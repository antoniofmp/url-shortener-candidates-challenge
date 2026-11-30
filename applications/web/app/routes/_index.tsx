import { ArrowRight, ExternalLink, LoaderCircle, MousePointerClick } from "lucide-react";
import { data, Form, Link, useNavigation } from "react-router";
import type { Route } from "./+types/_index";
import { CopyButton } from "~/components/copy-button";
import { Alert } from "~/components/ui/alert";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { createShortLink } from "~/lib/links.server";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Shortly · URL shortener" },
    { name: "description", content: "Shorten your URLs quickly and track their clicks." },
  ];
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const result = await createShortLink(formData.get("url"));

  if (!result.ok) {
    return data({ link: null, error: result.message }, { status: result.status });
  }
  return { link: result.link, error: null };
}

export default function Index({ actionData }: Route.ComponentProps) {
  const navigation = useNavigation();
  const submitting = navigation.state === "submitting";
  const error = actionData?.error ?? null;
  const link = actionData?.link ?? null;

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          URL Shortener
        </h1>
        <p className="text-muted-foreground">
          Paste a URL, get a short link, and see how many people click it.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          {/* noValidate: validation messages come from the server so web and API agree. */}
          <Form method="post" noValidate className="flex flex-col gap-3">
            <Label htmlFor="url">Destination URL</Label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                id="url"
                name="url"
                type="text"
                inputMode="url"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                placeholder="https://example.com/a/very/long/link"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "url-error" : undefined}
                disabled={submitting}
              />
              <Button type="submit" size="lg" disabled={submitting} className="sm:w-36">
                {submitting ? (
                  <>
                    <LoaderCircle className="animate-spin" />
                    Shortening…
                  </>
                ) : (
                  "Shorten"
                )}
              </Button>
            </div>
            {error && (
              <Alert id="url-error" variant="destructive">
                {error}
              </Alert>
            )}
          </Form>
        </CardContent>
      </Card>

      {link && (
        <Card aria-live="polite">
          <CardHeader>
            <CardTitle>Your short link is ready</CardTitle>
            <CardDescription className="break-all">
              Redirects to {link.originalUrl}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 p-2 pl-3">
              <a
                href={link.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-w-0 flex-1 truncate font-mono text-sm font-medium text-primary hover:underline"
              >
                {link.shortUrl}
              </a>
              <CopyButton value={link.shortUrl} withLabel />
              <Button asChild variant="ghost" size="icon">
                <a
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open short link in a new tab"
                >
                  <ExternalLink />
                </a>
              </Button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge variant="secondary">
                <MousePointerClick className="size-3" />
                {link.clickCount} clicks so far
              </Badge>
              <Button asChild variant="link" size="sm">
                <Link to="/links">
                  View all links <ArrowRight />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
