# SwissKnife for Cardputer Zero

![SwissKnife startup artwork](swiss_intro.png)

· 320 × 170 application for Raspberry Pi OS and APPLaunch ·

## Overview

Cardputer Zero is a graphical interface for the existing SwissKnife Python engine. The terminal entry point is `../swiss_knife.py`; both interfaces use the same `../core/` and `../modules/` files. No modules are copied into the Cardputer application source. The GUI runs as a regular user, while a restricted helper launches selected modules with root privileges.

Earlier releases were launched on a physical Cardputer Zero running Debian 13. The display, keyboard mapping, and a Recon scan on the built-in Wi-Fi interface were checked. Other modules and external adapters still need hardware-specific tests. The desktop simulator does not prove operation on a physical device.

## Platform and design

- [M5Stack hardware documentation](https://docs.m5stack.com/en/CardputerZero): ARM64, 512 MB RAM, ST7789V 320 × 170 display, physical keyboard, and USB ports.
- [M5Stack keyboard guide](https://docs.m5stack.com/en/compute/cardputerzero/usage): directional keys, Enter, Esc, and launcher shortcuts.
- [CardputerZero launcher](https://github.com/CardputerZero/launcher): APPLaunch uses LVGL, framebuffer, and evdev; installed applications are discovered through `.desktop` entries.
- [AppBuilder Python framebuffer example](https://github.com/CardputerZero/AppBuilder/tree/main/examples/Python_FrameBuffer_HelloWorld): the basis for the Python/Pillow/NumPy display path.
- [AppBuilder Debian packager](https://github.com/CardputerZero/AppBuilder/blob/main/scripts/pack-deb.sh): the official `.deb` packaging tool.

The official C/C++ template uses LVGL. SwissKnife uses the official Python framebuffer approach to call the shared Python engine directly. Pillow draws the 320 × 170 screens and NumPy converts frames to RGB565. The GUI redraws when its state changes and periodically refreshes status indicators. Smoothness of the full key-to-display path should be measured on the installed release.

## Architecture

```text
swiss_knife.py ─┐
                ├── core/ + modules/ + public html/
CardputerZero/ ─┘
```

`core/engine.py` exposes the module catalogue, dependency and hardware status, operations, results, errors, and cancellation. Each Cardputer menu item invokes the **same module file** as the terminal interface. The bridge forwards prompts from `input`, `getpass`, and `stdin.readline` to the GUI. Modules run in separate processes so they do not block the display loop. `core/hardware.py` discovers network interfaces, USB devices, GPS serial ports, the default route, tools, and permissions.

Only the selected module process receives root privileges. The packaged helper accepts catalogue labels from `core/features.py`, maps them to installed module files, and rejects code that is not installed with safe root ownership. The GUI cannot pass an arbitrary command to sudo. Cancellation signals the module so its existing `KeyboardInterrupt` cleanup can run; hardware-specific cleanup still needs device testing.

Each package build reads the current `core/`, `modules/`, public `html/`, and `swiss_knife.py` files from this repository. There is no manual module synchronization. **`git pull` updates source code but does not update an already installed `.deb` application.** Rebuild and reinstall the package after changing the engine.

## Modules and prerequisites

| Module | Shared file | Main prerequisites |
| --- | --- | --- |
| Recon | `modules/recon.py` | Wi-Fi and `iw`; monitor features need a compatible adapter |
| PCAP | `modules/pcap_zeek.py` | One pcap folder (`SWISSKNIFE_PCAP_DIR` or saved `pcap-dir`) and `zeek` |
| Start Wardrive / GPS setup | `modules/wardrive.py` | Wi-Fi, USB GPS receiver, and valid NMEA data |
| ARP scan | `modules/arp_scanner.py` | IPv4 connection and network tools |
| IP.CAM finder | `modules/ipcam_finder.py` | IPv4 connection and network tools |
| Deauth | `modules/deauth.py` | Monitor-capable adapter and Aircrack-ng; `mdk4`/`bully` where used |
| Portal / WPA Portal | `modules/portal.py` | AP-capable adapter, `hostapd`, `dnsmasq`, `iptables` |
| Mimic Networks | `modules/page.py` | Monitor-capable USB (`wlan1`); built-in `wlan0` cannot enter monitor mode. Hidden OpenAP + probe advertise + Portal |
| Evil Twin | `modules/twins.py` | Suitable AP and monitor adapters, `hostapd`, `dnsmasq` |
| Handshaker | `modules/handshaker.py` | Monitor-capable adapter, Aircrack-ng, Scapy |
| WiFi Poet | `modules/wifi_poet.py` | Monitor-capable adapter, `mdk4`, Python dependencies |
| Dragon Drain | `modules/dragon_drain.py` | Additional specialized tools and external sources |

Recon provides Scaner and Sniffer views. Scaner has a duration control and network result cards. Sniffer shows live AP, probe, and packet counts, with controls to stop, inspect results, resume, or return to the menu. Attacks use graphical steps for interface, SSID source, scan duration, network, and portal template where applicable. Technical Enter confirmations are automated. Result data comes from events emitted by the shared modules rather than terminal table parsing. Several modules provide Start/Stop dashboards; ARP scan and IP.CAM finder provide result cards. Wardrive shows observed networks and saved row counts.

A module may change an adapter's mode or network profile and interrupt an SSH management connection. Selecting a management interface requires an additional confirmation. Monitor, AP, GPS, and external-tool behavior depends on the connected hardware and requires testing.

## Main menu and display

The application starts with `CardputerZero/swiss_intro.png`. After 2.5 seconds, “PRESS ANY KEY” appears; the next key opens the main menu. The APPLaunch icon comes from `CardputerZero/icon.png` and is staged as `packaging/icon.png`.

The main menu follows the terminal menu order and adds Settings:

- **Recon** — Scaner or Sniffer, and PCAP (browse one folder, run Zeek).
- **Attacks** — Deauth, Portal, Evil Twin, Handshaker, WiFi Poet, Dragon Drain, ARP scan, IP.CAM finder.
- **Wardrive** — Start Wardrive and GPS setup.
- **Pager** — WPA2 captive portal, and Mimic Networks (hidden OpenAP, collect probes, advertise those names, serve Portal).
- **Settings** — Screen and About.
- **Exit** — return to APPLaunch.

The main menu can be shown as a list or as a 4 × 2 icon grid on one screen. Navigation wraps from the last item to the first and from the first to the last. Submenus use the list view. Esc replaces the terminal menu's Back item.

![Simulator preview of menu tiles, list, settings, and module screens](assets/ui-preview.png)

The preview uses example interface names and simulated values. Settings → Screen controls the idle timeout (Never, 30 seconds, 1, 2, 5, or 10 minutes) and the List/Tiles menu layout. Preferences are stored in `~/.local/state/swissknife/cardputer-settings.json`. The first key after sleep only wakes the display. The USB Wi-Fi indicator lights only when a network interface from a USB adapter is detected; an `lsusb` entry alone is insufficient.

## Keyboard controls

JanOS app also provides **SubGHz** (Quick Scan, Hunter, Listen, SD signals, weather, jammer, Tesla, and RF settings) and **NFC** (read/save, card library, emulation, dictionary, and bus selection) over the selected JanOS serial link. SubGHz RF settings are stored in the Cardputer user settings; frequency correction is stored by JanOS on the C5. The SubGHz and NFC libraries remain on the C5 SD card. These screens require the corresponding CC1101 or NFC hardware connected to JanOS.

| Key | Action |
| --- | --- |
| Arrows or `F/X/Z/C` (including their Fn mappings) | Navigate menus and lists; while editing text, `F/X/Z/C` enter letters |
| Enter | Select or submit an answer |
| Esc | Go back; request cancellation during an operation |
| `fn+K` (Home) | Return to the main menu and stop an active module |
| `fn+L/M` (PageUp/PageDown) | Scroll faster |
| Q in About | Show the repository QR code |
| Space in a multi-network picker | Toggle a network selection |
| Z/C or F/X in Scaner duration | Change duration by 1 or 5 seconds; T opens direct entry |
| Letters, digits, Backspace | Edit responses; secret values are hidden |
| Long Esc press | System-level exit to APPLaunch |

The app reads standard Linux evdev events. Override the input device with `APPLAUNCH_KEYBOARD_DEVICE` or `LV_LINUX_KEYBOARD_DEVICE`; otherwise it finds a readable keyboard with Enter and Esc. USB Wi-Fi interfaces are detected dynamically and are not assumed to be `wlan1`.

## Build

On Linux, install `python3`, `dpkg-deb`, `python3-pil`, and `python3-numpy`, then run from the SwissKnife repository root:

```bash
git clone https://github.com/CardputerZero/AppBuilder.git ../AppBuilder
APPBUILDER_DIR=../AppBuilder bash CardputerZero/scripts/build.sh
```

The result is `dist/swissknife-cardputer_0.2.18-<revision>_arm64.deb`. A dirty source tree adds a timestamp to the revision. Raise `PKG_VERSION` in `CardputerZero/packaging/meta.env` for an installed-app upgrade. The script uses the official AppBuilder packager, then repacks with `root:root` ownership and verifies the final archive. This ownership check is required by the restricted module runner and prevents a package that would reject every module.

The [GitHub Actions workflow](../.github/workflows/cardputer-zero.yml) builds and validates the package. `CardputerZero/app-builder.json` supplies project discovery metadata. Publishing to the Application Store needs separate store metadata, licensing decisions, four clean 320 × 170 screenshots, and real-device validation; a local `.deb` does not require store publication.

## Install or upgrade

Use your own Cardputer login and host address. For example, set the variables below to the device's actual values before running the deployment script:

```bash
CARDPUTER_USER=your-user
CARDPUTER_HOST=192.0.2.10  # Replace this documentation-only address
bash CardputerZero/scripts/deploy.sh dist/swissknife-cardputer_0.2.18-*_arm64.deb "$CARDPUTER_USER@$CARDPUTER_HOST"
```

The deploy script copies the package to the device, installs it through `apt --no-install-recommends`, and removes the temporary uploaded file. A package upgrade replaces application code while keeping user data. It does not automatically change network profiles or start AP/DHCP services.

Installed paths:

- Application: `/usr/share/APPLaunch/apps/swissknife-cardputer/`
- Launcher wrapper: `/usr/share/APPLaunch/bin/swissknife-cardputer`
- Desktop entry: `/usr/share/APPLaunch/applications/swissknife-cardputer.desktop`
- Privileged helper: `/usr/libexec/swissknife-cardputer/run-module`
- USB Wi-Fi ownership helper: `/usr/libexec/swissknife-cardputer/wifi-ownership`

`apt` installs the dependencies declared in the package, including Aircrack-ng, Scapy, `hostapd`, `dnsmasq-base`, `mdk4`, `bully`, and network tools. Dragon Drain may install or build additional tools at first use; this needs separate Debian 13 testing.

The `postinst` hook adds the installing login user (or UID 1000) to available `video`, `input`, `dialout`, and `plugdev` groups. Log out and in again, or reboot, for new group membership. If APPLaunch runs under a different account, add that account to the required groups. A narrow sudoers rule permits the Wi-Fi scan helper and `run-module` helper; the latter validates module names and installed files. The rule is removed on uninstall.

GUI logs are under `~/.local/state/swissknife/log/` for the APPLaunch user. Root-run module data is under `/var/lib/swissknife/`. These paths are outside the package and survive upgrades. Optional private portal templates belong in `/var/lib/swissknife/html/` with root ownership, directory mode `0700`, and file mode `0600`. Portal and Evil Twin can list them alongside public packaged templates. Only Git-tracked public HTML files enter the package.

## Desktop development

On a computer with Python, Tkinter, Pillow, and NumPy:

```bash
python3 -m venv .venv
.venv/bin/pip install Pillow numpy
.venv/bin/python -m CardputerZero.app.main --dev
```

Debian/Ubuntu may also need `python3-tk`. The simulator shows example Wi-Fi interfaces, GPS, module statuses, results, errors, and keyboard navigation. Simulated screens and results are marked `DEMO` or `[SIMULATED]`; they are not real-device test results.

Run the hardware-independent tests with:

```bash
python3 -m unittest discover -s CardputerZero/tests -p 'test_*.py'
```

## Troubleshooting and limitations

- **Black screen:** check the detected `fb_st7789v` framebuffer, its 320 × 170 RGB565 mode, and `video` group access. The display may be `/dev/fb1`, not `/dev/fb0`.
- **No keyboard input:** check `/dev/input/`, `input` group access, and `APPLAUNCH_KEYBOARD_DEVICE`.
- **No GPS fix:** check `/dev/serial0`, `dialout` access, NMEA output, and satellite reception. GPS setup probes common baud rates; the UART device alone does not guarantee a fix.
- **Module immediately says “Installed runner is missing or unsafe”:** check that the installed application files are root-owned. Rebuild with `CardputerZero/scripts/build.sh`; its final ownership check rejects a bad package.
- **Wi-Fi scan permission error:** check `/etc/sudoers.d/swissknife-cardputer`, the APPLaunch account, and whether `iw dev <interface> info` recognizes the adapter. The scan helper does not change adapter mode or network profiles.
- **USB adapter disappears:** compare `lsusb -t`, `ip -br link`, and `iw dev`; inspect `journalctl -k -b --no-pager` for USB reset, firmware, or driver errors. `lsusb` alone does not prove that a network interface exists. Module logs are under `~/.local/state/swissknife/log/cardputer-*.log` or `SWISSKNIFE_DATA_DIR`. If the interface is absent from `ip link`, `ip link set up` cannot recreate it.
- **Cancellation:** it interrupts the current `iw` call, NMEA read, and later LAN scan tasks. Existing `ping` processes have short timeouts. Cleanup behavior still needs hardware testing.
- **Performance:** an earlier offscreen measurement found roughly 520 ms per RGB565 conversion with the Python loop and 4.36 ms with NumPy on the same device. End-to-end key-to-display latency should be measured on the installed release.

Use SwissKnife only on networks and devices you are authorized to test.
