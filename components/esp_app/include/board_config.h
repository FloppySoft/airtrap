#ifndef BOARD_CONFIG_H
#define BOARD_CONFIG_H

/*
 * Target: ESP32-C3 OLED 0.42" Display
 * Reference: https://www.espboards.dev/esp32/esp32-c3-oled-042/
 * Docs: docs/HARDWARE_TARGET.md
 *
 * Adjust pin mappings here only if your PCB revision differs.
 */

/* Onboard 0.42" OLED (72x40, SSD1306-compatible over I2C0) */
#define BOARD_OLED_SDA_GPIO        5
#define BOARD_OLED_SCL_GPIO        6
#define BOARD_OLED_I2C_ADDR        0x3C
#define BOARD_OLED_I2C_PORT        0
#define BOARD_OLED_I2C_FREQ_HZ     400000
#define BOARD_OLED_WIDTH           72
#define BOARD_OLED_HEIGHT          40
#define BOARD_OLED_COL_OFFSET      30  /* Verified on hardware via border/ruler photo */
#define BOARD_OLED_ROW_OFFSET      12  /* Verified on hardware via 0xD3 (0x0C) + 0xAD 0x30 */

/*
 * Physical Internet Control:
 * Default uses the onboard BOOT button (GPIO9, active-LOW, momentary press = toggle).
 * Note: holding GPIO9 LOW during reset/power-on still enters ROM download mode (safe recovery).
 * To switch to an external latching toggle switch on free pin GPIO10:
 *   BOARD_NET_SWITCH_GPIO 10, BOARD_NET_SWITCH_ACTIVE_HI 1, BOARD_NET_SWITCH_IS_MOMENTARY 0
 */
#define BOARD_NET_SWITCH_GPIO         9
#define BOARD_NET_SWITCH_ACTIVE_HI    0   /* 0: pressed=LOW (BOOT button with 10K pull-up) */
#define BOARD_NET_SWITCH_IS_MOMENTARY 1   /* 1: each press toggles latched ON/OFF state */
#define BOARD_NET_SWITCH_DEBOUNCE_MS  50

/* Optional Onboard Status LED (active-LOW, strapping pin — never drive hard LOW at reset) */
#define BOARD_STATUS_LED_GPIO      8
#define BOARD_STATUS_LED_ACTIVE_LO 1

/* Router defaults */
#define APP_MAX_AP_CLIENTS         4
#define APP_AP_SUBNET_IP           "192.168.77.1"
#define APP_AP_SUBNET_MASK         "255.255.255.0"
#define APP_AP_DEFAULT_CHANNEL     6

#endif /* BOARD_CONFIG_H */
