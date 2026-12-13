import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { buildSchemaGraph, listOperations, type TreeDirection } from "@spec0/schema-graph";
import { SchemaGraphView, SchemaTreeView, type SchemaTreeHandle } from "@spec0/schema-graph/react";
import { ArrowLeft, Copy, X } from "lucide-react";
import { Resizer } from "./Resizer";
import { SchemaView } from "./SchemaView";
import type { ParsedSpec } from "../lib/spec";

export type GraphMode = "graph" | "tree";

interface Props {
  spec: ParsedSpec;
  /**
   * The schema (or, in the tree, the operation) everything is centred on. The
   * graph and the tree share it. Null means the most-connected schema.
   */
  focus: string | null;
  onFocus: (id: string | null) => void;
  mode: GraphMode;
  onMode: (mode: GraphMode) => void;
  direction: TreeDirection;
  onDirection: (direction: TreeDirection) => void;
  panelWidth: number;
  onPanelWidth: (width: number) => void;
  onSelectOperation: (id: string) => void;
}

/**
 * The Graph section: the schema graph with a narrow panel for the selected
 * schema, or the same focus read as a tree, field by field.
 */
export function GraphView({
  spec,
  focus,
  onFocus,
  mode,
  onMode,
  direction,
  onDirection,
  panelWidth,
  onPanelWidth,
  onSelectOperation,
}: Props) {
  const [operations, setOperations] = useState(false);
  const [simple, setSimple] = useState(false);
  // Tidy up puts back the boxes the user dragged; the graph says when there are any.
  const [tidy, setTidy] = useState(0);
  const [moved, setMoved] = useState(false);
  const [repeats, setRepeats] = useState(true);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Array<{ focus: string | null; direction: TreeDirection }>>([]);
  const tree = useRef<SchemaTreeHandle>(null);

  const graph = useMemo(() => buildSchemaGraph(spec.doc), [spec.doc]);
  const names = useMemo(() => graph.schemas.map((s) => s.name).sort((a, b) => a.localeCompare(b)), [graph]);
  const schemaNames = useMemo(() => new Set(names), [names]);
  const operationIds = useMemo(() => listOperations(graph).map((op) => op.id), [graph]);
  const simpleCount = graph.schemas.filter((s) => s.simple).length;

  // Back goes through this API's trail only.
  useEffect(() => setHistory([]), [spec.sourceName]);

  const focusIsSchema = focus !== null && schemaNames.has(focus);
  const focusIsOperation = focus !== null && !focusIsSchema && operationIds.includes(focus);

  /** Move the focus and remember where it was, for Back. */
  const refocus = (next: string | null, nextDirection = direction) => {
    if (next === focus && nextDirection === direction) return;
    setHistory((h) => [...h, { focus, direction }]);
    onFocus(next);
    if (nextDirection !== direction) onDirection(nextDirection);
  };
  const goBack = () => {
    const previous = history[history.length - 1];
    if (!previous) return;
    setHistory((h) => h.slice(0, -1));
    onFocus(previous.focus);
    onDirection(previous.direction);
  };
  useEffect(() => {
    if (mode === "tree") tree.current?.focus();
  }, [mode]);

  const copyText = async () => {
    const text = tree.current?.asText();
    if (!text) return;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  /** G switches between the graph and the tree, unless you're typing. */
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
    if (event.key !== "g" && event.key !== "G") return;
    const target = event.target as HTMLElement;
    if (target.closest("input, select, textarea, [contenteditable]")) return;
    event.preventDefault();
    onMode(mode === "graph" ? "tree" : "graph");
  };

  return (
    <div className="split graph-split">
      {/* The canvas keeps every pixel the panel isn't using: the detail
          panel is a narrow, draggable, dismissible sidecar, not a second
          half of the screen. */}
      <div className={`graph-wrap${mode === "tree" ? " tree-mode" : ""}`} onKeyDown={onKeyDown}>
        {mode === "graph" ? (
          <SchemaGraphView
            key={spec.sourceName}
            graph={graph}
            initialSchema={focusIsSchema ? focus : undefined}
            height="100%"
            hidePanel
            toolbar={false}
            operations={operations}
            simple={simple}
            onSelectSchema={(name) => refocus(name)}
            tidyUp={tidy}
            onMovedChange={setMoved}
          />
        ) : (
          <SchemaTreeView
            ref={tree}
            key={spec.sourceName}
            graph={graph}
            focus={focus ?? undefined}
            onFocusChange={(id) => refocus(id, operationIds.includes(id) ? "contains" : direction)}
            direction={direction}
            onDirectionChange={onDirection}
            collapseRepeats={repeats}
            onBack={goBack}
            height="auto"
            className="graph-tree"
          />
        )}
        <div className="graph-toolbar">
          <div className="segmented" role="radiogroup" aria-label="Graph or tree">
            <button
              type="button"
              role="radio"
              aria-checked={mode === "graph"}
              className="segment"
              onClick={() => onMode("graph")}
              title="The schemas around the focus (G)"
            >
              Graph
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={mode === "tree"}
              className="segment"
              onClick={() => onMode("tree")}
              title="The focus read field by field (G)"
            >
              Tree
            </button>
          </div>

          {mode === "graph" ? (
            <div className="segmented" role="radiogroup" aria-label="What the graph shows">
              <button type="button" role="radio" aria-checked={!operations} className="segment" onClick={() => setOperations(false)}>
                Schemas
              </button>
              <button type="button" role="radio" aria-checked={operations} className="segment" onClick={() => setOperations(true)}>
                With operations
              </button>
            </div>
          ) : (
            <div className="segmented" role="radiogroup" aria-label="Which way the tree reads">
              <button
                type="button"
                role="radio"
                aria-checked={focusIsOperation || direction === "contains"}
                className="segment"
                onClick={() => onDirection("contains")}
                title="Every field it holds, with its type (Tab)"
              >
                Contains
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={!focusIsOperation && direction === "usedBy"}
                className="segment"
                disabled={focusIsOperation}
                onClick={() => onDirection("usedBy")}
                title={
                  focusIsOperation
                    ? "An operation is read by what it sends and returns"
                    : "Every field that holds it, up to the operations (Tab)"
                }
              >
                Used by
              </button>
            </div>
          )}

          {names.length > 0 && (
            <label className="graph-focus">
              <span className="meta">Focus</span>
              <select
                className="select"
                value={mode === "graph" ? (focusIsSchema ? focus! : "") : (focus ?? "")}
                onChange={(event) => refocus(event.target.value || null)}
              >
                {(mode === "graph" ? !focusIsSchema : !focus) && <option value="">Most connected</option>}
                {mode === "graph" ? (
                  names.map((name) => <option key={name}>{name}</option>)
                ) : (
                  <>
                    <optgroup label="Schemas">
                      {names.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </optgroup>
                    {operationIds.length > 0 && (
                      <optgroup label="Operations">
                        {operationIds.map((id) => (
                          <option key={id}>{id}</option>
                        ))}
                      </optgroup>
                    )}
                  </>
                )}
              </select>
            </label>
          )}

          {mode === "graph" ? (
            <>
              {simpleCount > 0 && (
                <label className="graph-simple" title="Named primitives, enums and arrays of scalars: nothing to expand">
                  <input
                    type="checkbox"
                    className="switch"
                    role="switch"
                    checked={simple}
                    onChange={(event) => setSimple(event.target.checked)}
                  />
                  Simple types <span className="mono meta">{simpleCount}</span>
                </label>
              )}
              <button
                type="button"
                className="btn tight graph-tidy"
                disabled={!moved}
                onClick={() => setTidy((n) => n + 1)}
                title={moved ? "Put the boxes you moved back and lay the graph out again" : "Drag a box to arrange the graph"}
              >
                Tidy up
              </button>
              <span className="spacer" />
              <div className="graph-legend meta" aria-label="Legend">
                <span>
                  <span className="legend-line ref" aria-hidden /> field refers to
                </span>
                {operations && (
                  <span>
                    <span className="legend-line uses" aria-hidden /> operation uses
                  </span>
                )}
                <span>Click a schema for its fields</span>
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn tight"
                disabled={!history.length}
                onClick={goBack}
                title="Back to the previous focus (Backspace)"
              >
                <ArrowLeft size={13} /> Back
              </button>
              <button
                type="button"
                className="btn tight"
                onClick={() => tree.current?.openLevels(2)}
                title="Open everything two levels down from the top"
              >
                Open 2 levels
              </button>
              <label className="graph-simple" title="Show a schema that's already open above as one collapsed row">
                <input
                  type="checkbox"
                  className="switch"
                  role="switch"
                  checked={repeats}
                  onChange={(event) => setRepeats(event.target.checked)}
                />
                Collapse repeats
              </label>
              <span className="spacer" />
              <button
                type="button"
                className="btn tight"
                onClick={() => void copyText()}
                title="Copy the rows on screen as indented text"
              >
                <Copy size={13} /> {copied ? "Copied" : "Copy as text"}
              </button>
            </>
          )}
        </div>
      </div>
      {mode === "graph" && focusIsSchema && (
        <>
          <Resizer width={panelWidth} onChange={onPanelWidth} min={260} max={620} />
          <section
            className="pane detail"
            style={{ width: panelWidth, flex: `0 0 ${panelWidth}px` }}
          >
            <div className="detail-head">
              <span className="meta">Schema</span>
              <span className="spacer" />
              <button
                className="icon-btn tight"
                onClick={() => onFocus(null)}
                title="Close panel"
                aria-label="Close schema panel"
              >
                <X size={14} />
              </button>
            </div>
            <SchemaView
              spec={spec}
              name={focus!}
              onSelectSchema={(name) => refocus(name)}
              onSelectOperation={onSelectOperation}
            />
          </section>
        </>
      )}
    </div>
  );
}
