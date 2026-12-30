import { Image } from '@/components/base/image/image';

export function Avatar() {
  return (
    <Image
      imageSrc="/images/photos/duck_tag.webp"
      alt="Portrait of Dmitry Demidovich"
      width={1254}
      height={1254}
      className="aspect-square rounded-control"
      fallbackClassName="aspect-square"
    />
  );
}
