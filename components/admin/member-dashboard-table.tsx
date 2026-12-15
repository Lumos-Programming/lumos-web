"use client";

import { useState, useMemo } from "react";
import type { AdminMemberRow } from "@/lib/admin/actions";
import {
  EMPTY_FILTERS,
  filterMembers,
  getActiveFilters,
  getFacultyFilterOptions,
  getGenderFilterOptions,
  getInterestFilterOptions,
  getLineFilterOptions,
  getMemberStatus,
  getMemberTypeFilterOptions,
  getStatusFilterOptions,
  getStatusLabel,
  getYearFilterOptions,
  updateFacet,
  type Facet,
  type FacetKey,
  type MemberFilters,
} from "@/lib/admin/member-filter";
import { FacetedFilter } from "@/components/admin/faceted-filter";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { SlidersHorizontal, X } from "lucide-react";

type ColumnDef = {
  id: string;
  label: string;
  defaultVisible: boolean;
  render: (row: AdminMemberRow) => React.ReactNode;
};

const COLUMNS: ColumnDef[] = [
  {
    id: "name",
    label: "氏名",
    defaultVisible: true,
    render: (r) => (
      <div>
        <div className="font-medium">
          {r.lastName} {r.firstName}
        </div>
        {r.nickname && (
          <div className="text-xs text-muted-foreground">{r.nickname}</div>
        )}
      </div>
    ),
  },
  {
    id: "discord",
    label: "Discord",
    defaultVisible: true,
    render: (r) => (
      <div>
        <div className="text-sm">{r.discordUsername}</div>
        {r.discordHandle && (
          <div className="text-xs text-muted-foreground">
            @{r.discordHandle}
          </div>
        )}
      </div>
    ),
  },
  {
    id: "studentId",
    label: "学籍番号",
    defaultVisible: true,
    render: (r) => (
      <span className="font-mono text-sm">{r.studentId || "—"}</span>
    ),
  },
  {
    id: "memberType",
    label: "種別",
    defaultVisible: true,
    render: (r) =>
      r.memberType ? (
        <Badge variant="outline">{r.memberType}</Badge>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: "year",
    label: "学年",
    defaultVisible: true,
    render: (r) => r.year || <span className="text-muted-foreground">—</span>,
  },
  {
    id: "faculty",
    label: "学部/学府",
    defaultVisible: true,
    render: (r) =>
      r.faculty || <span className="text-muted-foreground">—</span>,
  },
  {
    id: "gender",
    label: "性別",
    defaultVisible: false,
    render: (r) => r.gender || <span className="text-muted-foreground">—</span>,
  },
  {
    id: "interests",
    label: "興味分野",
    defaultVisible: false,
    render: (r) =>
      r.interests.length > 0 ? (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {r.interests.map((tag) => (
            <Badge key={tag} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: "github",
    label: "GitHub",
    defaultVisible: false,
    render: (r) =>
      r.github ? (
        <a
          href={`https://github.com/${r.github}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline"
        >
          {r.github}
        </a>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: "x",
    label: "X",
    defaultVisible: false,
    render: (r) =>
      r.x ? (
        <a
          href={`https://x.com/${r.x}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-blue-600 hover:underline"
        >
          @{r.x}
        </a>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
  {
    id: "line",
    label: "LINE",
    defaultVisible: true,
    render: (r) =>
      r.hasLine ? (
        <span className="text-sm">{r.lineName || "—"}</span>
      ) : (
        <span className="text-muted-foreground">未連携</span>
      ),
  },
  {
    id: "status",
    label: "ステータス",
    defaultVisible: true,
    render: (r) => {
      // ステータスフィルタと同じ判定を使い、表示と絞り込みを一致させる
      const status = getMemberStatus(r);
      const label = getStatusLabel(status);
      if (status === "optedOut")
        return <Badge variant="destructive">{label}</Badge>;
      if (status === "registered")
        return (
          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
            {label}
          </Badge>
        );
      return <Badge variant="outline">{label}</Badge>;
    },
  },
  {
    id: "createdAt",
    label: "登録日",
    defaultVisible: false,
    render: (r) =>
      r.createdAt ? (
        <span className="text-sm text-muted-foreground whitespace-nowrap">
          {new Date(r.createdAt).toLocaleDateString("ja-JP")}
        </span>
      ) : (
        <span className="text-muted-foreground">—</span>
      ),
  },
];

// 各タブで独立して機能するフィルターパネル
function FilterPanel({
  members,
  visibleColumns,
  onToggleColumn,
}: {
  members: AdminMemberRow[];
  visibleColumns: Set<string>;
  onToggleColumn: (id: string) => void;
}) {
  // 検索語と各カテゴリの選択は、この1つの state にまとめて持つ
  const [filters, setFilters] = useState<MemberFilters>(EMPTY_FILTERS);

  // カテゴリの並び順がボタンと適用中チップの並び順になる
  const facets = useMemo<Facet[]>(() => {
    const all: Facet[] = [
      {
        key: "types",
        title: "種別",
        options: getMemberTypeFilterOptions(members),
      },
      {
        key: "years",
        title: "学年",
        // 選択中の種別で選べる学年だけを出す
        options: getYearFilterOptions(members, filters.types),
      },
      {
        key: "faculties",
        title: "学部/学府",
        options: getFacultyFilterOptions(members),
      },
      {
        key: "genders",
        title: "性別",
        options: getGenderFilterOptions(members),
      },
      {
        key: "interests",
        title: "興味分野",
        options: getInterestFilterOptions(members),
      },
      { key: "line", title: "LINE", options: getLineFilterOptions(members) },
      {
        key: "statuses",
        title: "ステータス",
        options: getStatusFilterOptions(members),
      },
    ];
    // データにある値だけを出すカテゴリは、選択肢が1つ以下（退会済タブの
    // ステータスなど）なら絞り込む意味がないので出さない
    const dataDriven: FacetKey[] = ["interests", "line", "statuses"];
    return all.filter(
      (f) => !dataDriven.includes(f.key) || f.options.length > 1,
    );
  }, [members, filters.types]);

  const filtered = useMemo(
    () => filterMembers(members, filters),
    [members, filters],
  );
  const activeFilters = getActiveFilters(filters, facets);

  function setFacet(key: FacetKey, values: ReadonlySet<string>) {
    setFilters((prev) => updateFacet(prev, key, values, members));
  }

  function removeFilter(key: FacetKey, value: string) {
    setFilters((prev) => {
      const next = new Set(prev[key]);
      next.delete(value);
      return updateFacet(prev, key, next, members);
    });
  }

  // 検索語は検索ボックスで見えているので残し、カテゴリの選択だけを外す
  function clearFacets() {
    setFilters((prev) => ({ ...EMPTY_FILTERS, query: prev.query }));
  }

  const visibleCols = COLUMNS.filter((c) => visibleColumns.has(c.id));

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input
          placeholder="氏名・Discord・学籍番号で検索"
          aria-label="氏名・Discord・学籍番号で検索"
          value={filters.query}
          onChange={(e) => {
            const query = e.target.value;
            setFilters((prev) => ({ ...prev, query }));
          }}
          className="h-8 w-full sm:w-64"
        />
        {facets.map((facet) => (
          <FacetedFilter
            key={facet.key}
            title={facet.title}
            options={facet.options}
            selected={filters[facet.key]}
            onChange={(next) => setFacet(facet.key, next)}
          />
        ))}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-8 gap-1">
              <SlidersHorizontal className="h-4 w-4" />
              カラム
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuLabel>表示カラム</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {COLUMNS.map((col) => (
              <DropdownMenuCheckboxItem
                key={col.id}
                checked={visibleColumns.has(col.id)}
                onCheckedChange={() => onToggleColumn(col.id)}
              >
                {col.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} / {members.length} 件
        </span>
      </div>

      {activeFilters.length > 0 && (
        <div
          role="group"
          aria-label="適用中のフィルター"
          className="flex flex-wrap items-center gap-1.5"
        >
          {activeFilters.map((f) => (
            <Badge
              key={`${f.key}:${f.value}`}
              variant="secondary"
              className="gap-1 pr-1 font-normal"
            >
              <span className="text-muted-foreground">{f.title}:</span>
              {f.label}
              <button
                type="button"
                onClick={() => removeFilter(f.key, f.value)}
                aria-label={`${f.title}「${f.label}」の絞り込みを解除`}
                className="rounded-sm p-0.5 hover:bg-muted-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs"
            onClick={clearFacets}
          >
            すべてクリア
          </Button>
        </div>
      )}

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {visibleCols.map((col) => (
                <TableHead key={col.id} className="whitespace-nowrap">
                  {col.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleCols.length}
                  className="text-center text-muted-foreground py-8"
                >
                  該当するメンバーがいません
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((row) => (
                <TableRow key={row.discordId}>
                  {visibleCols.map((col) => (
                    <TableCell key={col.id} className="align-top py-2">
                      {col.render(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export function MemberDashboardTable({
  members,
}: {
  members: AdminMemberRow[];
}) {
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    () => new Set(COLUMNS.filter((c) => c.defaultVisible).map((c) => c.id)),
  );

  const activeMembers = useMemo(
    () => members.filter((m) => !m.optedOut),
    [members],
  );
  const retiredMembers = useMemo(
    () => members.filter((m) => m.optedOut),
    [members],
  );

  function toggleColumn(id: string) {
    setVisibleColumns((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <Tabs defaultValue="active">
      <TabsList>
        <TabsTrigger value="active">
          在籍中
          <span className="ml-1.5 text-xs opacity-70">
            {activeMembers.length}
          </span>
        </TabsTrigger>
        <TabsTrigger value="retired">
          退会済
          <span className="ml-1.5 text-xs opacity-70">
            {retiredMembers.length}
          </span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="active" className="mt-4">
        <FilterPanel
          members={activeMembers}
          visibleColumns={visibleColumns}
          onToggleColumn={toggleColumn}
        />
      </TabsContent>

      <TabsContent value="retired" className="mt-4">
        <FilterPanel
          members={retiredMembers}
          visibleColumns={visibleColumns}
          onToggleColumn={toggleColumn}
        />
      </TabsContent>
    </Tabs>
  );
}
