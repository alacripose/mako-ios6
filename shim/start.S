/*
 * mako shim: the smallest image this phone can be handed, and the first thing the port needs
 * to prove. It prints one line on the console the phone's own command line names and halts.
 *
 * Every address here was read from this device, not copied from another board:
 *
 *   console      0x16340000  /proc/iomem row `uartdm_resource`, and the cmdline's `console=ttyHSL0`
 *   load address 0x80208000  the boot partition's own ANDROID! header, kernel_addr
 *   stack top    0x80800000  inside the first System RAM bank (0x80200000-0x887fffff) that
 *                            /proc/iomem reports, above the kernel and below the ramdisk base
 *   UART SR/TF   0x08 / 0x70 drivers/tty/serial/msm_serial.c, UARTDM registers; TX_READY is bit 2
 *
 * The status register is polled before every word, so an absent console stalls here rather than
 * printing into nothing and looking successful.
 */
    .syntax unified
    .arm
    .section .text.start, "ax", %progbits
    .global _start
_start:
    ldr     sp, =0x80800000
    ldr     r4, =message
next_word:
    ldr     r0, [r4], #4
    cmp     r0, #0
    beq     halt
    bl      put_word
    b       next_word
halt:
    b       halt

put_word:
    ldr     r1, =0x16340000
wait_ready:
    ldr     r2, [r1, #0x08]          /* UARTDM_SR */
    tst     r2, #0x04                /* UARTDM_SR_TX_READY */
    beq     wait_ready
    str     r0, [r1, #0x70]          /* UARTDM_TF, four characters per word */
    bx      lr

    .align 2
message:
    .asciz "mako shim alive on uartdm, halting  \n"
    .align 2
    .space 8, 0
