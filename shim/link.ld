/* The link address is the boot partition's own kernel_addr, so the image is honest about where
   the bootloader will place it. No ramdisk, no second stage: one text section and a stack. */
ENTRY(_start)
SECTIONS
{
    . = 0x80208000;
    .text : {
        KEEP(*(.text.start))
        *(.text*)
    }
    .rodata : { *(.rodata*) }
    /DISCARD/ : { *(.comment) *(.note*) *(.ARM.attributes) }
}
