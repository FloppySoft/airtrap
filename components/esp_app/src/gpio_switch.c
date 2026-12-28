#include "gpio_switch.h"
#include "board_config.h"
#include "switch_debounce.h"

#include "driver/gpio.h"

static switch_debouncer_t s_debouncer;
#if BOARD_NET_SWITCH_IS_MOMENTARY
static bool s_latched_on = false;
#endif

void gpio_switch_init(void) {
    gpio_config_t cfg = {
        .pin_bit_mask = 1ULL << BOARD_NET_SWITCH_GPIO,
        .mode = GPIO_MODE_INPUT,
        /* Open-circuit / released defaults to OFF */
        .pull_up_en = BOARD_NET_SWITCH_ACTIVE_HI ? GPIO_PULLUP_DISABLE : GPIO_PULLUP_ENABLE,
        .pull_down_en = BOARD_NET_SWITCH_ACTIVE_HI ? GPIO_PULLDOWN_ENABLE : GPIO_PULLDOWN_DISABLE,
        .intr_type = GPIO_INTR_DISABLE,
    };
    gpio_config(&cfg);
    switch_debouncer_init(&s_debouncer, BOARD_NET_SWITCH_DEBOUNCE_MS, BOARD_NET_SWITCH_ACTIVE_HI != 0);
#if BOARD_NET_SWITCH_IS_MOMENTARY
    s_latched_on = false;
#endif
}

bool gpio_switch_poll(uint32_t now_ms, bool *out_changed) {
    int raw = gpio_get_level(BOARD_NET_SWITCH_GPIO);
    bool edge = switch_debouncer_update(&s_debouncer, raw, now_ms);
    bool changed = false;

#if BOARD_NET_SWITCH_IS_MOMENTARY
    /* Toggle latched state only on press edge (debounced transition to logical ON) */
    if (edge && switch_debouncer_is_on(&s_debouncer)) {
        s_latched_on = !s_latched_on;
        changed = true;
    }
    if (out_changed) {
        *out_changed = changed;
    }
    return s_latched_on;
#else
    changed = edge;
    if (out_changed) {
        *out_changed = changed;
    }
    return switch_debouncer_is_on(&s_debouncer);
#endif
}

bool gpio_switch_is_on(void) {
#if BOARD_NET_SWITCH_IS_MOMENTARY
    return s_latched_on;
#else
    return switch_debouncer_is_on(&s_debouncer);
#endif
}

bool gpio_switch_raw_pressed(void) {
    int raw = gpio_get_level(BOARD_NET_SWITCH_GPIO);
    return BOARD_NET_SWITCH_ACTIVE_HI ? (raw == 1) : (raw == 0);
}

void gpio_switch_force_off(void) {
#if BOARD_NET_SWITCH_IS_MOMENTARY
    s_latched_on = false;
#endif
}

void gpio_switch_force_on(void) {
#if BOARD_NET_SWITCH_IS_MOMENTARY
    s_latched_on = true;
#endif
}
