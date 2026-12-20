/*
 * mako_boot.S - first instructions at boot image kernel_addr.
 * Arms APQ8064 APCS watchdog, paints a visible marker into the bootloader-active
 * MDP4 DMA_P scanout buffer, then with the MMU off reads the first word of four
 * device pages and paints a 5x8 bit grid right after each read. The reads are
 * UART 0x16340000 grid C0, GCC 0x00900000 grid C1, GIC distributor 0x02000000
 * grid C2 and timer 0x0200A000 grid C3. Then it prints one bounded UARTDM line
 * and jumps to XNU __start physical.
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
    movt    r1, #0x0032
    /* Run 75: 0x00320000 at 32768 Hz is 100 s, just past the 90 s capture, so the hardware resets the phone after capture while preserving marker hold to 90 s. */
    str     r1, [r0, #0x4c]
    str     r1, [r0, #0x5c]
    mov     r1, #1
    str     r1, [r0, #0x40]

    /* Dedicated 24-bit RGB888 framebuffer at physical 0x82000000.
     * Control block at physical 0x882ff000: +0 fb_phys, +4 stride, +8 height.
     * Program the active MDP4 DMA_P video pipe to scan this buffer while
     * keeping the bootloader DSI panel pipeline and recorded panel timings.
     */
    movw    r4, #0xf000
    movt    r4, #0x882f
    movw    r2, #0x0000
    movt    r2, #0x8200
    movw    r3, #0x0900
    str     r2, [r4, #0]
    str     r3, [r4, #4]
    movw    r5, #1280
    str     r5, [r4, #8]
    mov     r0, r2
    mov     r1, r3
    mov     r2, #1280
    mov     r3, #0
    bl      paint_screen

    /* MDP4 core setup and DMA_P video pipe pointing at 0x82000000. */
    movw    r4, #0x0000
    movt    r4, #0x0510
    adr     r5, mdp_pipe_table
    bl      apply_table

    /* MMU-off probe: read the first word, then paint its grid before the next read.
     * A hang leaves the previous grid on screen. */
    movw    r4, #0x0000
    movt    r4, #0x1634
    ldr     r1, [r4, #0]
    mov     r0, #0xC0
    bl      paint_grid

    /* Run 49 clock/power reads with the MMU off. Reload r4 before every read
     * because paint_grid clobbers r4-r11. Hold each grid for the camera. */
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x08]
    mov     r0, #0xE0
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x0c]
    mov     r0, #0xE1
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x88]
    mov     r0, #0xE2
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x34]
    mov     r0, #0xE3
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x2c]
    mov     r0, #0xE4
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x28]
    mov     r0, #0xE5
    bl      paint_grid
    bl      hold_long
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x08]
    mov     r0, #0xE6
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x28]
    mov     r0, #0xE7
    bl      paint_grid
    bl      hold_grid

    /* Run 50: set GPT_ENABLE bit 0 and DGT_ENABLE bit 0 with the MMU off,
     * then read status and both counts twice after a long hold. Reload r4
     * before every access because paint_grid clobbers r4-r11. */
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x0c]
    orr     r1, r1, #1
    str     r1, [r4, #0x0c]
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x2c]
    orr     r1, r1, #1
    str     r1, [r4, #0x2c]
    dsb     sy
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x88]
    mov     r0, #0xF0
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x08]
    mov     r0, #0xF1
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x28]
    mov     r0, #0xF2
    bl      paint_grid
    bl      hold_long
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x08]
    mov     r0, #0xF3
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x28]
    mov     r0, #0xF4
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x0c]
    mov     r0, #0xF5
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0208
    ldr     r1, [r4, #0x2c]
    mov     r0, #0xF6
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0x88]
    mov     r0, #0xF7
    bl      paint_grid
    bl      hold_grid
    movw    r4, #0x0000
    movt    r4, #0x0090
    ldr     r1, [r4, #0]
    mov     r0, #0xC1
    bl      paint_grid

    movw    r4, #0x0000
    movt    r4, #0x0200
    ldr     r1, [r4, #0]
    mov     r0, #0xC2
    bl      paint_grid

    movw    r4, #0xa000
    movt    r4, #0x0200
    ldr     r1, [r4, #0]
    mov     r0, #0xC3
    bl      paint_grid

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
    .asciz "mako xnu boot: watchdog armed; marker white; jumping __start\r\n"
    .balign 4
    .word   0

/* paint_screen(r0=fb_phys, r1=stride, r2=height, r3=mode)
 * mode 0 solid white; 1 top white/bottom black; 2 top black/bottom white;
 * 3 left white/right black; 4 left black/right white.
 */
paint_screen:
    mov     r12, lr
    mov     r4, r0
    mov     r5, r1
    mov     r6, r2
    mov     r7, r3
    mov     r8, #0
row_loop:
    cmp     r8, r6
    bhs     paint_done
    mul     r10, r8, r5
    add     r10, r4, r10
    cmp     r7, #0
    beq     row_white
    cmp     r7, #1
    beq     mode1_row
    cmp     r7, #2
    beq     mode2_row
    cmp     r7, #3
    beq     mode3_row
    cmp     r7, #4
    beq     mode4_row
    b       row_white
mode1_row:
    lsr     r11, r6, #1
    cmp     r8, r11
    blo     row_white
    b       row_black
mode2_row:
    lsr     r11, r6, #1
    cmp     r8, r11
    blo     row_black
    b       row_white
mode3_row:
    mov     r11, #1
    b       fill_split
mode4_row:
    mov     r11, #0
    b       fill_split
row_white:
    mov     r0, r10
    mov     r1, r5
    mov     r2, #0xFFFFFFFF
    bl      fill_area
    b       next_row
row_black:
    mov     r0, r10
    mov     r1, r5
    mov     r2, #0
    bl      fill_area
    b       next_row
fill_split:
    mov     r0, r10
    lsr     r1, r5, #1
    cmp     r11, #1
    moveq   r2, #0xFFFFFFFF
    movne   r2, #0
    bl      fill_area
    mov     r0, r10
    lsr     r3, r5, #1
    add     r0, r0, r3
    sub     r1, r5, r3
    cmp     r11, #1
    moveq   r2, #0
    movne   r2, #0xFFFFFFFF
    bl      fill_area
    b       next_row
next_row:
    add     r8, r8, #1
    b       row_loop
paint_done:
    bx      r12

/* fill_area(r0=ptr, r1=bytes, r2=word) */
fill_area:
    tst     r0, #3
    bne     byte_loop
word_loop:
    cmp     r1, #4
    blo     byte_loop
    str     r2, [r0], #4
    sub     r1, r1, #4
    b       word_loop
byte_loop:
    cmp     r1, #0
    beq     fill_done
    strb    r2, [r0], #1
    sub     r1, r1, #1
    b       byte_loop
fill_done:
    bx      lr

/* hold_grid: about 0.1-0.2 s; hold_long: about 0.4-0.8 s. */
hold_grid:
    movw    r7, #0x0000
    movt    r7, #0x0400
hold_grid_loop:
    subs    r7, r7, #1
    bne     hold_grid_loop
    bx      lr
hold_long:
    movw    r7, #0x0000
    movt    r7, #0x1000
hold_long_loop:
    subs    r7, r7, #1
    bne     hold_long_loop
    bx      lr

/* paint_grid(r0=tag, r1=value): 5 rows by 8 columns of 96x256 pixel cells.
 * Row 0 is the tag byte, bits 7..0 from left to right. Rows 1..4 are value
 * bits 31..0, bit 31 top left. White is 1, black is 0. Same layout as the
 * kernel mako_marker_word grid, on the 0x82000000 buffer with 0x900 stride.
 */
paint_grid:
    mov     r12, lr
    mov     r9, r0
    mov     r10, r1
    movw    r5, #0x0000
    movt    r5, #0x8200
    movw    r6, #0x0900
    mov     r4, #0
pg_row:
    cmp     r4, #1280
    bhs     pg_done
    lsr     r7, r4, #8
    cmp     r7, #0
    bne     pg_value
    mov     r8, r9
    b       pg_byte
pg_value:
    mov     r2, #4
    sub     r2, r2, r7
    mov     r3, r2, lsl #3
    mov     r8, r10, lsr r3
pg_byte:
    mov     r11, r4
    mul     r11, r11, r6
    add     r11, r11, r5
    mov     r7, #0
pg_col:
    cmp     r7, #8
    bhs     pg_next
    mov     r2, #7
    sub     r2, r2, r7
    mov     r2, r8, lsr r2
    tst     r2, #1
    moveq   r2, #0
    movne   r2, #0xFFFFFFFF
    mov     r3, #288
    mul     r3, r7, r3
    add     r0, r11, r3
    mov     r1, #288
    bl      fill_area
    add     r7, r7, #1
    b       pg_col
pg_next:
    add     r4, r4, #1
    b       pg_row
pg_done:
    bx      r12

/* apply_table: r4=MMIO base, r5=table of (offset,value) pairs ending 0xffffffff */
apply_table:
    ldr     r0, [r5], #4
    cmp     r0, #0xffffffff
    beq     table_done
    ldr     r1, [r5], #4
    str     r1, [r4, r0]
    b       apply_table
table_done:
    bx      lr

    .balign 4
mdp_pipe_table:
    .word   0x0000000c, 0x00000000
    .word   0x000000c0, 0x0707ffff
    .word   0x000000c4, 0x03073f3f
    .word   0x00000070, 0x00000003
    .word   0x0000004c, 0x00002222
    .word   0x00000400, 0x000007ff
    .word   0x00000404, 0x00030050
    .word   0x00000038, 0x00000049
    .word   0x00010004, 0x0000000b
    .word   0x00010100, 0x00000000
    .word   0x000100fc, 0x00000001
    .word   0x00091004, 0x00000047
    .word   0x00000028, 0x00290000
    .word   0x00000030, 0x00000004
    .word   0x00090000, 0x000012bf
    .word   0x00090004, 0x05000300
    .word   0x00090008, 0x82000000
    .word   0x0009000c, 0x00000900
    .word   0x00090010, 0x05000300
    .word   0x00090070, 0x00ff0000
    .word   0x000e0000, 0x00000001
    .word   0x0000000c, 0x00000001
    .word   0xffffffff, 0x00000000
