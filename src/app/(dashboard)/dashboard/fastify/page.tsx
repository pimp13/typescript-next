"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import { cn, truncateText } from "@/lib/utils";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format, parseISO } from "date-fns";
import { BellIcon, FileXCorner, RefreshCcwIcon } from "lucide-react";
import { toast } from "sonner";

// --------- TYPES ---------
// interface ArticleResponseFromFastify {
//   ok: boolean;
//   message: string;
//   data: Data;
// }

interface ArticleResponseFromFastify {
  articles: Article[];
  user: User;
}

interface Article {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  meta: Meta;
  isActive: boolean;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface Meta {
  test: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
}

interface UpdateArticleStatusPayload {
  id: string;
  isActive: boolean;
}

// --------- HOOKS AND FETCHER ---------
const fetchArticlesFromFastify = () => {
  return apiFetch<ArticleResponseFromFastify>("/api/articles/all", {
    method: "GET",
  });
};

const ARTICLES_QUERY_KEY = ["send-req-to-fastify"];
const useFetchArticlesFromFastify = () => {
  return useQuery({
    queryKey: ARTICLES_QUERY_KEY,
    queryFn: async () => (await fetchArticlesFromFastify()).data!,
  });
};

const updateArticleStatus = ({ id, isActive }: UpdateArticleStatusPayload) => {
  return apiFetch(`/api/articles/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ isActive }),
  });
};

const useUpdateArticleStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateArticleStatus,

    // Optimistic Update
    onMutate: async ({ id, isActive }) => {
      await queryClient.cancelQueries({
        queryKey: ARTICLES_QUERY_KEY,
      });

      const previousData =
        queryClient.getQueryData<ArticleResponseFromFastify>(
          ARTICLES_QUERY_KEY,
        );

      queryClient.setQueryData<ArticleResponseFromFastify>(
        ARTICLES_QUERY_KEY,
        (oldData: ArticleResponseFromFastify) => {
          if (!oldData) return oldData;

          return {
            ...oldData,
            articles: oldData.articles.map((article) =>
              article.id === id ? { ...article, isActive } : article,
            ),
          };
        },
      );

      return { previousData };
    },

    // Rollback if request fails
    onError: (_error, _variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(ARTICLES_QUERY_KEY, context.previousData);
      }
    },

    // Sync with server
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ARTICLES_QUERY_KEY,
      });
    },
  });
};

// --------- HELPER COMPOENNT ---------
interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div className="w-full space-y-4">
      {/* Table Header */}
      <div className="flex items-center gap-4 rounded-lg border bg-muted/30 px-4 py-3">
        {Array.from({ length: columns }).map((_, i) => (
          <div key={i} className="flex-1">
            <Skeleton className="h-3 w-2/5 rounded-full" />
          </div>
        ))}
      </div>

      {/* Table Rows */}
      <div className="divide-y rounded-xl border bg-card">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-4">
            {Array.from({ length: columns }).map((_, j) => (
              <div key={j} className="flex flex-1 items-center gap-3">
                {j === 0 && (
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                )}

                <div className="flex-1 space-y-2">
                  <Skeleton
                    className={`h-3 rounded-full ${
                      j === 0 ? "w-3/4" : "w-2/3"
                    }`}
                  />
                  {j === 0 && <Skeleton className="h-2.5 w-1/2 rounded-full" />}
                </div>
              </div>
            ))}

            <Skeleton className="size-8 shrink-0 rounded-md" />
          </div>
        ))}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between pt-1">
        <Skeleton className="h-3 w-32 rounded-full" />

        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="size-8 rounded-md" />
          ))}
        </div>
      </div>
    </div>
  );
}

function ArticleTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i} className="hover:bg-transparent">
          {/* Title */}
          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="size-9 shrink-0 rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-28 rounded-full" />
                <Skeleton className="h-2.5 w-20 rounded-full opacity-60" />
              </div>
            </div>
          </TableCell>

          {/* Content */}
          <TableCell>
            <Skeleton className="h-3.5 w-40 rounded-full" />
          </TableCell>

          {/* Published At */}
          <TableCell className="hidden md:table-cell">
            <Skeleton className="h-3.5 w-24 rounded-full" />
          </TableCell>

          {/* Is Active */}
          <TableCell>
            <div className="flex items-center gap-3">
              <Skeleton className="h-5 w-9 rounded-full" />
              <Skeleton className="h-3.5 w-14 rounded-full" />
            </div>
          </TableCell>

          {/* Actions */}
          <TableCell>
            <div className="flex justify-end gap-2">
              <Skeleton className="size-8 rounded-lg" />
              <Skeleton className="size-8 rounded-lg" />
            </div>
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

type EmptyArticleSectionProps = {
  refetchAction: () => void;
  isRefetching: boolean;
};
export function EmptyArticleSection({
  isRefetching,
  refetchAction,
}: EmptyArticleSectionProps) {
  return (
    <Empty className="h-full bg-muted/30">
      <EmptyHeader>
        <EmptyMedia className="size-12" variant="icon">
          <FileXCorner className="size-6" />
        </EmptyMedia>
        <EmptyTitle>No Articles</EmptyTitle>
        <EmptyDescription className="max-w-xs text-pretty">
          Article yaft nashod mitoni refresh bokoni ta shayad article biyad.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button
          variant="outline"
          className="cursor-pointer"
          onClick={refetchAction}
          disabled={isRefetching}
        >
          <RefreshCcwIcon
            className={cn("size-4", isRefetching && "animate-spin")}
          />
          Refresh
        </Button>
      </EmptyContent>
    </Empty>
  );
}

// --------- PAGE COMPOENNT ---------
export default function FastifyPage() {
  const {
    data: articlesData,
    isLoading: fastifyArticlesLoading,
    refetch: refetchArticlesFromFastify,
    isRefetching: isRefetchArticleFromFastify,
  } = useFetchArticlesFromFastify();

  const updateStatusMutation = useUpdateArticleStatus();

  return (
    <section>
      <Card className="border-border/70 shadow-none scroll-mt-20">
        <CardHeader>
          <CardTitle>Article From Fastify</CardTitle>
          <CardDescription className="flex flex-col gap-1">
            <p>Mooderiat articles ba backend fastify va front next js.</p>
            <p className="dark:text-neutral-400/90">
              I Love Go(Golang) and TypeScript.
            </p>
          </CardDescription>
        </CardHeader>

        <CardContent>
          <section className="overflow-hidden rounded-2xl border border-border/70 bg-card/60">
            {fastifyArticlesLoading && !articlesData ? (
              // Initial Loading
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Content</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Published At
                    </TableHead>
                    <TableHead>Is Active</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  <ArticleTableSkeleton rows={5} />
                </TableBody>
              </Table>
            ) : articlesData?.articles.length === 0 ? (
              // Empty State
              <EmptyArticleSection
                isRefetching={isRefetchArticleFromFastify}
                refetchAction={refetchArticlesFromFastify}
              />
            ) : (
              // Table Data
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Content</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Published At
                    </TableHead>
                    <TableHead>Is Active</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {articlesData?.articles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell className="font-medium">
                        {article.title}
                      </TableCell>

                      <TableCell>{truncateText(article.content)}</TableCell>

                      <TableCell className="hidden text-muted-foreground md:table-cell">
                        {format(parseISO(article.publishedAt), "MMM d, HH:mm")}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Switch
                            id={`article-${article.id}`}
                            checked={article.isActive}
                            disabled={
                              updateStatusMutation.isPending &&
                              updateStatusMutation.variables?.id === article.id
                            }
                            onCheckedChange={(checked) => {
                              updateStatusMutation.mutate(
                                {
                                  id: article.id,
                                  isActive: checked,
                                },
                                {
                                  onSuccess: (res) => {
                                    toast.success(
                                      res.message || "Successfully saved!",
                                    );
                                  },
                                  onError: (error) => {
                                    toast.error(
                                      error.message || "Failed to save!",
                                    );
                                  },
                                },
                              );
                            }}
                            className="data-[state=checked]:bg-emerald-500 cursor-pointer"
                          />

                          <label
                            htmlFor={`article-${article.id}`}
                            className={cn(
                              "cursor-pointer text-sm font-semibold",
                              article.isActive
                                ? "text-emerald-600 dark:text-emerald-400"
                                : "text-muted-foreground",
                            )}
                          >
                            {article.isActive ? "Active" : "Inactive"}
                          </label>
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <p>Actions</p>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </section>
        </CardContent>
      </Card>
    </section>
  );
}
/*
{fastifyArticlesLoading ? (
  <div className="space-y-3">
    <TableSkeleton />
  </div>
) : articlesData?.articles.length === 0 ? (
  <EmptyArticleSection
    isRefetching={isRefetchArticleFromFastify}
    refetchAction={refetchArticlesFromFastify}
  />
) : (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead>Title</TableHead>
        <TableHead>Content</TableHead>
        <TableHead className="hidden md:table-cell">
          Published At
        </TableHead>
        <TableHead>Is Active</TableHead>
        <TableHead className="text-right">Actions</TableHead>
      </TableRow>
    </TableHeader>

    <TableBody>
      {articlesData?.articles.map((article) => (
        <TableRow key={article.id}>
          <TableCell className="font-medium">{article.title}</TableCell>

          <TableCell>{truncateText(article.content)}</TableCell>

          <TableCell className="hidden text-muted-foreground md:table-cell">
            {format(parseISO(article.publishedAt), "MMM d, HH:mm")}
          </TableCell>

          <TableCell>
            <div className="flex items-center gap-3">
              <Switch
                id={`article-${article.id}`}
                checked={article.isActive}
                disabled={
                  updateStatusMutation.isPending &&
                  updateStatusMutation.variables?.id === article.id
                }
                onCheckedChange={(checked) => {
                  updateStatusMutation.mutate(
                    {
                      id: article.id,
                      isActive: checked,
                    },
                    {
                      onSuccess: (res) => {
                        toast.success(
                          res.message || "Successfully saved!",
                        );
                      },
                      onError: (res) => {
                        toast.success(res.message || "Failed saved!");
                      },
                    },
                  );
                }}
                className="data-[state=checked]:bg-emerald-500 cursor-pointer"
              />

              <label
                htmlFor={`article-${article.id}`}
                className={cn(
                  "cursor-pointer text-sm font-semibold",
                  article.isActive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground",
                )}
              >
                {article.isActive ? "Active" : "Inactive"}
              </label>
            </div>
          </TableCell>

          <TableCell className="text-right">
            <p>Actions</p>
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
)}
*/
