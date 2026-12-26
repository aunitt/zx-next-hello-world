#include <arch/zxn.h>
#include <input.h>
#include <stdio.h>
#include <sys/ioctl.h>

enum { WAITING = 1, GREETED = 2 };

/* JNEXT reads this byte by name using the linker's map. */
volatile unsigned char greeting_state;

static void draw_screen(void)
{
    zx_cls(PAPER_BLACK);

    if (greeting_state == WAITING) {
        ioctl(1, IOCTL_OTERM_FCOLOR, BRIGHT | INK_WHITE);
        ioctl(1, IOCTL_OTERM_SET_CURSOR_COORD, 9, 10);
        puts("Hello, World!");
        ioctl(1, IOCTL_OTERM_SET_CURSOR_COORD, 6, 13);
        puts("Press SPACE to begin");
    } else {
        ioctl(1, IOCTL_OTERM_FCOLOR, BRIGHT | INK_GREEN);
        ioctl(1, IOCTL_OTERM_SET_CURSOR_COORD, 5, 10);
        puts("Hello, Spectrum Next!");
    }
}

int main(void)
{
    zx_border(INK_BLACK);
    greeting_state = WAITING;
    draw_screen();

    while (!in_key_pressed(IN_KEY_SCANCODE_SPACE)) {
        /* Wait for the first press, even without a ROM keyboard handler. */
    }

    greeting_state = GREETED;
    draw_screen();
    for (;;) {
        /* Keep the greeting visible. */
    }
}
