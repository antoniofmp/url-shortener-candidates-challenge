import { ChevronLeft, ChevronRight, ExternalLink, Plus } from "lucide-react";
import { Link, redirect, useNavigation } from "react-router";
import type { Route } from "./+types/links";
import { CopyButton } from "~/components/copy-button";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Skeleton } from "~/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { formatCount, formatDateTime } from "~/lib/format";
import { listLinks } from "~/lib/links.server";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Links · Shortly" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const requested = Number(new URL(request.url).searchParams.get("page") ?? "1");
  const result = await listLinks(Number.isFinite(requested) ? requested : 1);

  // e.g. /links?page=99 when only 3 pages exist: send the user to the last real page.
  if (result.page > result.totalPages) {
    throw redirect(`/links?page=${result.totalPages}`);
  }
  return result;
}

const SKELETON_ROWS = 5;

export default function Links({ loaderData }: Route.ComponentProps) {
  const { items, page, totalPages, total } = loaderData;
  const navigation = useNavigation();
  // True while moving between pages of this list (the loader is re-running).
  const loadingPage =
    navigation.state === "loading" && navigation.location.pathname === "/links";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Your links</h1>
          <p className="text-sm text-muted-foreground">
            {formatCount(total)} {total === 1 ? "link" : "links"} · click statistics update
            every time someone opens a short link.
          </p>
        </div>
        <Button asChild>
          <Link to="/">
            <Plus /> New link
          </Link>
        </Button>
      </div>

      {total === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-14 text-center">
            <p className="font-medium">No links yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Shorten your first URL and it will show up here with its click count.
            </p>
            <Button asChild>
              <Link to="/">Shorten a URL</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table aria-busy={loadingPage}>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Short link</TableHead>
                <TableHead>Destination</TableHead>
                <TableHead className="text-right">Clicks</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Last click</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loadingPage
                ? Array.from({ length: SKELETON_ROWS }, (_, i) => (
                    <TableRow key={i} className="hover:bg-transparent">
                      <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-56" /></TableCell>
                      <TableCell><Skeleton className="ml-auto h-5 w-10" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    </TableRow>
                  ))
                : items.map((link) => (
                    <TableRow key={link.code}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <a
                            href={link.shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-mono text-sm font-medium text-primary hover:underline"
                          >
                            {link.shortUrl.replace(/^https?:\/\//, "")}
                          </a>
                          <CopyButton value={link.shortUrl} />
                        </div>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <a
                          href={link.originalUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={link.originalUrl}
                          className="flex items-center gap-1 text-muted-foreground hover:text-foreground"
                        >
                          <span className="truncate">{link.originalUrl}</span>
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant={link.clickCount > 0 ? "default" : "secondary"}>
                          {formatCount(link.clickCount)}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {formatDateTime(link.createdAt)}
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">
                        {link.lastClickedAt ? formatDateTime(link.lastClickedAt) : "—"}
                      </TableCell>
                    </TableRow>
                  ))}
            </TableBody>
          </Table>

          <div className="flex items-center justify-between border-t px-4 py-3">
            <p className="text-sm text-muted-foreground">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 ? (
                <Button asChild variant="outline" size="sm">
                  <Link to={`/links?page=${page - 1}`} prefetch="intent">
                    <ChevronLeft /> Previous
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  <ChevronLeft /> Previous
                </Button>
              )}
              {page < totalPages ? (
                <Button asChild variant="outline" size="sm">
                  <Link to={`/links?page=${page + 1}`} prefetch="intent">
                    Next <ChevronRight />
                  </Link>
                </Button>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Next <ChevronRight />
                </Button>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
