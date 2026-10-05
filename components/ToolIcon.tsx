import Image from "next/image";

interface ToolIconProps {
  src: string;
  className?: string;
  sizes?: string;
}

export default function ToolIcon({ src, className, sizes = "80px" }: ToolIconProps) {
  const classes = ["ayam-route-icon", className].filter(Boolean).join(" ");

  return (
    <Image
      className={classes}
      src={src}
      alt=""
      aria-hidden="true"
      width={512}
      height={512}
      sizes={sizes}
    />
  );
}
