import Image from "next/image";

/**
 * 個別ページ（お知らせ・プロジェクト）の本文の先頭に置くアイキャッチ画像。
 * 機能ごとに画像の大きさが変わらないよう、ここで寸法を1か所に決めている。
 */
export function DetailEyecatch({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="mb-8 rounded-lg overflow-hidden">
      <Image
        src={src}
        alt={alt}
        width={1200}
        height={600}
        className="w-full object-contain max-h-96"
      />
    </div>
  );
}
