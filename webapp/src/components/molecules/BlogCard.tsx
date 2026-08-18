import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent } from '@/components/shadcn/card';
import { BlogpostListItem } from '@/api/definitions';

interface BlogCardProps {
  blogpost: BlogpostListItem;
}

export const BlogCard = ({ blogpost }: BlogCardProps) => {
  const imageUrl = blogpost.imageUrl || '/images/no-image.webp';

  return (
    <Link href={`/blog/${blogpost.slug}`}>
      <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
        <div className="aspect-video relative">
          <Image src={imageUrl} alt={blogpost.title} fill className="object-cover" unoptimized />
        </div>
        <CardContent className="p-4">
          <h3 className="font-semibold text-lg line-clamp-2 mb-2">{blogpost.title}</h3>
          {blogpost.tags && blogpost.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {blogpost.tags.slice(0, 3).map(tag => (
                <span key={tag} className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </Link>
  );
};
