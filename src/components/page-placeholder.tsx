import Link from "next/link";
import { Construction } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Temporary scaffold placeholder used while screens are still being designed
 * and built (see milestone tasks 03.x and beyond). Replace with the real page.
 */
export function PagePlaceholder({
  title,
  route,
  description,
  device,
  tags = [],
}: {
  title: string;
  route: string;
  description?: string;
  device?: string;
  tags?: string[];
}) {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Construction className="size-4 text-muted-foreground" />
          <span className="font-mono text-xs text-muted-foreground">{route}</span>
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {device || tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {device ? (
              <Badge variant="secondary" className="font-normal">
                {device}
              </Badge>
            ) : null}
            {tags.map((tag) => (
              <Badge key={tag} variant="outline" className="font-normal">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        <Button asChild size="sm" variant="outline">
          <Link href="/">Kembali ke beranda</Link>
        </Button>
        <Button asChild size="sm" variant="secondary" className="text-rose-600 hover:text-rose-700">
          <Link href="/auth/logout">Keluar (Logout)</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
