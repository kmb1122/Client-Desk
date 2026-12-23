import { getImageProps } from "next/image";

// object-cover trims the empty space above and below the artwork in the PNGs
export function Logo() {
  const common = { alt: "ClientDesk", width: 168, height: 56 };
  const {
    props: { srcSet: darkSrcSet },
  } = getImageProps({ ...common, src: "/darklogo.png" });
  const { props: lightProps } = getImageProps({
    ...common,
    src: "/lightlogo.png",
    loading: "eager",
  });

  return (
    <picture>
      <source srcSet={darkSrcSet} media="(prefers-color-scheme: dark)" />
      {/* getImageProps already returns the optimised attributes for this image */}
      {/* eslint-disable-next-line jsx-a11y/alt-text */}
      <img {...lightProps} className="-ml-1 h-8 w-42 object-cover" />
    </picture>
  );
}
