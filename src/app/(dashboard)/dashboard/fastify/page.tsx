"use client";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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

// --------- PAGE COMPOENNT ---------
export default function FastifyPage() {
  const { data: articlesData, isLoading: fastifyArticlesLoading } =
    useFetchArticlesFromFastify();

  const updateStatusMutation = useUpdateArticleStatus();

  return (
    <section>
      {/* {articlesData?.articles && articlesData.articles.length > 0 ? (
        <div>hllo</div>
      ) : (
        <div>No data</div>
      )} */}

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
          {fastifyArticlesLoading ? (
            <div className="space-y-3">
              {/* {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))} */}
              <TableSkeleton />
            </div>
          ) : articlesData?.articles.length === 0 ? (
            <div className="border border-rose-500/50 px-6 py-4 rounded-lg bg-rose-700/10">
              <p>No data</p>
            </div>
          ) : (
            <>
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
                              updateStatusMutation.mutate({
                                id: article.id,
                                isActive: checked,
                              });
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
            </>
          )}
        </CardContent>
      </Card>
    </section>
  );
}
