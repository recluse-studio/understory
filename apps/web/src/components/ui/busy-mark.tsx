import { useGT } from "@undrstrytools/client-runtime/en";
import { EllipsisIcon } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "~/lib/utils";

// No default size: inside a Button the parent's svg rule sizes the glyph.
const busyMarkVariants = cva("motion-safe:animate-settle", {
  variants: {
    size: {
      xs: "size-3",
      sm: "size-3.5",
      md: "size-4",
      lg: "size-5",
    },
    tone: {
      current: "",
      muted: "text-muted-foreground",
    },
  },
  defaultVariants: { tone: "current" },
});

function BusyMark({
  className,
  size,
  tone,
  ...props
}: React.ComponentPropsWithoutRef<typeof EllipsisIcon> & VariantProps<typeof busyMarkVariants>) {
  const gt = useGT();
  return (
    <EllipsisIcon
      aria-label={gt`Loading`}
      className={cn(busyMarkVariants({ size, tone }), className)}
      role="img"
      {...props}
    />
  );
}

export { BusyMark };
