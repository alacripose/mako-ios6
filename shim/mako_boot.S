/*
 * mako_boot.S - first instructions at boot image kernel_addr.
 * Arms APQ8064 APCS watchdog, prints one bounded UARTDM line, jumps to XNU __start physical.
 */
    .syntax unified
    .arm
    .section .text
    .global _start
_start:
    cpsid   if
    movw    r0, #0xa000
    movt    r0, #0x0208
    mov     r1, #0
    str     r1, [r0, #0x40]
    mov     r1, #1
    str     r1, [r0, #0x38]
    movw    r1, #0x0000
    movt    r1, #0x000a
    str     r1, [r0, #0x4c]
    str     r1, [r0, #0x5c]
    mov     r1, #1
    str     r1, [r0, #0x40]
    movw    r4, #0x0000
    movt    r4, #0x1634
    adr     r5, message
print_loop:
    ldr     r6, [r5], #4
    cmp     r6, #0
    beq     jump_kernel
    movw    r7, #0
    movt    r7, #0x0010
wait_ready:
    ldr     r2, [r4, #0x08]
    tst     r2, #0x04
    bne     send_word
    subs    r7, r7, #1
    bne     wait_ready
    b       jump_kernel
send_word:
    str     r6, [r4, #0x70]
    b       print_loop
jump_kernel:
    movw    r0, #:lower16:BOOTARGS_PHYS
    movt    r0, #:upper16:BOOTARGS_PHYS
    movw    r3, #:lower16:ENTRY_PHYS
    movt    r3, #:upper16:ENTRY_PHYS
    bx      r3
    .balign 4
message:
    .asciz "mako xnu boot: watchdog armed; jumping __start\r\n"
    .balign 4
    .word   0
