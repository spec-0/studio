import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ApiBar, API_PANEL_ID } from "./components/ApiBar";
import { ApiSwitcher } from "./components/ApiSwitcher";
import { AddedToast, AddToCollectionMenu } from "./components/collections/AddToCollection";
import { NameDialog } from "./components/collections/NameDialog";
import { CollectionsView } from "./components/collections/CollectionsView";
import { DeepLinkDialog } from "./components/DeepLinkDialog";
import { DocumentView } from "./components/DocumentView";
import { EnvironmentsDialog } from "./components/EnvironmentsDialog";
import { GraphView } from "./components/GraphView";
import { CopiedNote, HistoryDetail } from "./components/HistoryDetail";
import { HistoryView } from "./components/HistoryView";
import { Inspector } from "./components/Inspector";
import { Library } from "./components/Library";
import { McpView } from "./components/McpView";
import { MockKeyBar } from "./components/MockKeyBar";
import { MocksView } from "./components/MocksView";
import { MockJourneyDialog } from "./components/mock-journey/MockJourneyDialog";
import { OAuthDialog } from "./components/OAuthDialog";
import { OpenDialog } from "./components/OpenDialog";
import { OperationView } from "./components/OperationView";
import { PublishDialog } from "./components/PublishDialog";
import { RunDialog } from "./components/RunDialog";
import { SchemaView } from "./components/SchemaView";
import { RequestTabs } from "./components/RequestTabs";
import { ScratchView } from "./components/ScratchView";
import { DescribeSpecDialog } from "./components/DescribeSpecDialog";
import { AccountSettings } from "./components/settings/AccountSettings";
import { AppearanceSettings } from "./components/settings/AppearanceSettings";
import { DataSettings } from "./components/settings/DataSettings";
import { NetworkSettings } from "./components/settings/NetworkSettings";
import { AboutSettings } from "./components/settings/AboutSettings";
import { UpdateSettings } from "./components/settings/UpdateSettings";
import { SettingsView } from "./components/SettingsView";
import { Sidebar } from "./components/Sidebar";
import { StatusBar } from "./components/StatusBar";
import { ConsolePanel } from "./components/ConsolePanel";
import { AgentChatPanel } from "./components/agent-chat/AgentChatPanel";
import { RunNotices } from "./components/RunNotices";
import { runNotices, setOpenRunHandler, showLogWhenFinished, subscribeRunActivity } from "./lib/runActivity";
import { AgentChatSettings } from "./components/settings/AgentChatSettings";
import { toggleConsole } from "./lib/appConsole";
import { TitleBar } from "./components/TitleBar";
import { UpdateDialog } from "./components/UpdateDialog";
import { McpHost } from "./components/mcp/McpHost";
import { UrlBar } from "./components/UrlBar";
import { useAgentApp } from "./hooks/useAgentApp";
import { useBoot } from "./hooks/useBoot";
import { useBulkRun } from "./hooks/useBulkRun";
import { useCollections } from "./hooks/useCollections";
import { useConnectionSettings } from "./hooks/useConnectionSettings";
import { useDescribeSpec } from "./hooks/useDescribeSpec";
import { useDeepLinks } from "./hooks/useDeepLinks";
import { useDrafts } from "./hooks/useDrafts";
import { useDialogs } from "./hooks/useDialogs";
import { useDocumentFacts } from "./hooks/useDocumentFacts";
import { useEnvironments } from "./hooks/useEnvironments";
import { useHistoryRecords } from "./hooks/useHistoryRecords";
import { useLibrary } from "./hooks/useLibrary";
import { useLocalMocks, useLocalMocksFollowLibrary } from "./hooks/useLocalMocks";
import { targetOf, useMockJourney } from "./hooks/useMockJourney";
import { journeyAvailable } from "./lib/mockJourney";
import { useMockKey } from "./hooks/useMockKey";
import { useMocks } from "./hooks/useMocks";
import { useNavigation } from "./hooks/useNavigation";
import { useOAuth } from "./hooks/useOAuth";
import { usePublish } from "./hooks/usePublish";
import { useRequestHistory } from "./hooks/useRequestHistory";
import { useRequestSender } from "./hooks/useRequestSender";
import { useRequestTabs } from "./hooks/useRequestTabs";
import { useScratch } from "./hooks/useScratch";
import { SCRATCH_API_ID, scratchOwner } from "./lib/scratch";
import { useSession } from "./hooks/useSession";
import { useSettings } from "./hooks/useSettings";
import { useShortcuts } from "./hooks/useShortcuts";
import { useTargeting } from "./hooks/useTargeting";
import { useUpdater } from "./hooks/useUpdater";
import { useNotificationSources } from "./hooks/useNotifications";
import { useWorkspace } from "./hooks/useWorkspace";
import { hostOf } from "./lib/connection";
import { authFits } from "./lib/drafts";
import { interpolate, withNewEnvironment, type Variable } from "./lib/env";
import { attachApiIds, belongsTo } from "./lib/history";
import * as library from "./lib/library";
import type { LibraryEntry } from "./lib/library";
import type { ApiSection, TopTab } from "./lib/navigation";
import { describeExpiry } from "./lib/oauth";
import { canPublish, whyNotPublishable } from "./lib/publish";
import { toMarkdown } from "./lib/runner";
import { mentionChoices, runOutcome, type StudioContext, type StudioLink } from "./lib/agentChat";
import { sendTargetFor } from "./lib/shortcuts";
import { SAMPLE_NAME, SAMPLE_SPEC } from "./lib/sample";
import { openapiText, type OperationSpec, type ParsedSpec } from "./lib/spec";
import { apiIdFromRef, apiUrl, consumersUrl, DEFAULT_API_URL, DEFAULT_APP_URL } from "./lib/spec0";
import { openInBrowser } from "./lib/store";
import { declaredResponse, declaredSchemaName } from "./lib/response";

/**
 * The composition root: wires the hooks in `src/hooks` to the components in
 * `src/components`. State and behaviour live in the hooks; logic that doesn't
 * need React lives in `src/lib`.
 */
export default function App() {
  const [dragging, setDragging] = useState(false);

  const [hookDismissed, setHookDismissed] = useState(false);

  const { settings, setSettings, patchSettings } = useSettings();
  const { envFile, setEnvFile, saveEnvFile, activeEnv, vars, saveTarget } = useEnvironments();
  const {
    route,
    setRoute,
    current,
    setCurrent,
    spec,
    tab,
    setTab,
    query,
    setQuery,
    view,
    setView,
    operation,
    setOperation,
    schemaName,
    setSchemaName,
    graphFocus,
    setGraphFocus,
    graphMode,
    setGraphMode,
    treeDirection,
    setTreeDirection,
    docText,
    docTab,
    setDocTab,
    prefill,
    setPrefill,
    record,
    setRecord,
    copiedFrom,
    setCopiedFrom,
    specFingerprint,
    server,
    setServer,
    auth,
    setAuth,
    showSpec,
    closeApi,
  } = useWorkspace(envFile.activeId, setEnvFile);
  const { requests, setRequests, clearHistory, scratchHistory } = useRequestHistory();
  const drafts = useDrafts({ apiId: current?.id, spec, operation, prefilled: Boolean(prefill) });
  const { session, setSession, updateSession } = useSession();

  const {
    showOpen,
    setShowOpen,
    openTab,
    openAddAt,
    openMode,
    setOpenMode,
    showEnvs,
    setShowEnvs,
    showRun,
    setShowRun,
    showOAuth,
    setShowOAuth,
    showSwitcher,
    setShowSwitcher,
    openSignIn,
    openCatalog,
    closeOpen,
    closeOnEscape,
  } = useDialogs();
  const { connection, setConnection, saveConnectionSettings } = useConnectionSettings();
  const scratch = useScratch();

  const { oauthToken, oauthBusy, oauthError, setOauthError, acquireToken, usableToken, clearToken } =
    useOAuth(current, envFile.activeId, vars, connection);

  const localMocks = useLocalMocks();
  const localMockPort = current ? localMocks.running[current.id] ?? null : null;

  const { mockUrl, mock, mockBehind, unverifiedTarget, targetingMock, targets, envVersionSkew } =
    useTargeting({ session, current, spec, server, vars, connection, localMockPort });

  const { runResults, runningOp, runScope, runOperations, cancelRun } = useBulkRun({
    spec,
    server,
    auth,
    vars,
    mock,
    mockUrl,
    targets,
    connection,
    currentId: current?.id,
    environmentName: activeEnv?.name,
    specFingerprint,
    setRequests,
  });

  const {
    currentValues,
    sending,
    result,
    validation,
    requestError,
    curl,
    sentTo,
    curlCommand,
    restored,
    onValuesChange,
    clearResponse,
    doSend,
    saveResponseBody,
    doScratchSend,
  } = useRequestSender({
    route,
    spec,
    operation,
    server,
    auth,
    vars,
    mock,
    mockUrl,
    targets,
    connection,
    currentId: current?.id,
    environmentName: activeEnv?.name,
    specFingerprint,
    usableToken,
    scratch: scratch.active,
    patchSettings,
    setRequests,
    setCopiedFrom,
    snapshot: drafts.snapshot,
    onSent: drafts.onSent,
  });

  const { git, consumers, resetDocumentFacts } = useDocumentFacts(route, current, session);

  /**
   * Show a parsed spec, with no facts from the last document, and the auth it
   * was left with. Opening another API puts the response pane's answer aside
   * with its request; reopening the same one empties the pane.
   */
  const { authFor } = drafts;
  const applySpec = useCallback(
    (parsed: ParsedSpec, entry: LibraryEntry, text: string, focus?: { operationId: string }) => {
      if (entry.id === current?.id) clearResponse();
      showSpec(parsed, entry, text, focus);
      const remembered = authFor(entry.id);
      if (remembered !== undefined && authFits(remembered, parsed.securitySchemes.map((s) => s.name))) {
        setAuth(remembered);
      }
      resetDocumentFacts();
    },
    [showSpec, resetDocumentFacts, clearResponse, current?.id, authFor, setAuth],
  );

  const {
    entries,
    setEntries,
    loading,
    loadError,
    checking,
    syncReport,
    setSyncReport,
    fileInput,
    ingest,
    addWritten,
    openEntry,
    openFile,
    addFromUrl,
    refreshEntry,
    removeEntry,
    checkForUpdates,
    applyUpdate,
    doRefreshMock,
    saveMockKey,
  } = useLibrary({ session, requests, current, setCurrent, applySpec, closeApi });
  useLocalMocksFollowLibrary(entries, localMocks);

  // Auth is per API: remember what each was left with (typed values for this session only).
  const { rememberAuth } = drafts;
  useEffect(() => {
    if (current) rememberAuth(current.id, auth);
  }, [current, auth, rememberAuth]);

  const collections = useCollections({
    entries,
    setEntries,
    session,
    vars,
    activeEnv,
    connection,
    setRequests,
    showCollections: useCallback(() => setRoute("collections"), [setRoute]),
    localMocks,
    addEnvironment: useCallback(
      (draft: { name: string; variables: Variable[] }) => saveEnvFile(withNewEnvironment(envFile, draft)),
      [envFile, saveEnvFile],
    ),
  });
  useAgentApp({ entries, vars, activeEnv, connection, session, localMocks, collections, setRequests });
  const describe = useDescribeSpec({ history: requests, vars, addWritten, linkToSpec: collections.linkToSpec });

  const {
    showPublish,
    setShowPublish,
    teams,
    teamsError,
    publishing,
    publishResult,
    publishError,
    startPublish,
    doPublish,
  } = usePublish(session, current, setEntries);

  useBoot({
    settings: setSettings,
    envFile: setEnvFile,
    requests: setRequests,
    session: setSession,
    entries: setEntries,
    scratch: scratch.restore,
    connection: setConnection,
  });

  const nav = useNavigation({ route, setRoute, hasOpenApi: Boolean(spec) });
  const updater = useUpdater();
  useNotificationSources({ phase: updater.phase, entries });
  const mocks = useMocks(session, route === "mocks", {
    storedKey: useCallback(
      (mockServerId: string) => entries.find((entry) => entry.mockServerId === mockServerId)?.mockApiKey ?? null,
      [entries],
    ),
    onKeyChanged: useCallback(
      (mockServerId: string, key: string) => {
        void library.setMockKeyFor(mockServerId, key).then((next) => {
          setEntries(next);
          setCurrent((open) => (open ? next.find((entry) => entry.id === open.id) ?? open : open));
        });
      },
      [setEntries, setCurrent],
    ),
  });

  const goLibrary = useCallback(() => {
    setRoute("library");
    setRecord(null);
    setShowSwitcher(false);
  }, [setRoute, setRecord, setShowSwitcher]);

  const deepLinks = useDeepLinks({ entries, openEntry, addFromUrl, showLibrary: goLibrary });

  /**
   * History with older entries matched to their API by title where that's
   * unambiguous, so one API never appears twice in the log.
   */
  const log = useMemo(() => attachApiIds(requests, entries), [requests, entries]);
  const apiLog = useMemo(
    () => (current ? log.filter((entry) => belongsTo(entry, current)) : []),
    [log, current],
  );

  const { specFor, copyRecord } = useHistoryRecords({
    entries,
    current,
    spec,
    openEntry,
    setRoute,
    setOperation,
    setPrefill,
    setServer,
    setTab,
    setView,
    setRecord,
    setCopiedFrom,
    addScratch: scratch.add,
    clearResponse,
  });

  const openHistory = useCallback(() => {
    setRecord(null);
    setRoute("history");
  }, [setRecord, setRoute]);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setDragging(false);
      const file = event.dataTransfer.files?.[0];
      if (file) void file.text().then((text) => ingest(text, file.name, { kind: "file", ref: file.name }));
    },
    [ingest],
  );

  /** Show a scratch request (or the one last shown), starting one if there are none. */
  const showScratch = useCallback(
    (id?: string) => {
      if (id) scratch.select(id);
      else if (!scratch.state.requests.length) scratch.add();
      setRoute("scratch");
      setRecord(null);
      setCopiedFrom(null);
    },
    [scratch, setRoute, setRecord, setCopiedFrom],
  );

  /** Start a new scratch request and show it. */
  const newScratch = useCallback(() => {
    scratch.add();
    setRoute("scratch");
    setRecord(null);
    setCopiedFrom(null);
  }, [scratch, setRoute, setRecord, setCopiedFrom]);

  /** Show an operation of the open API in the editor, as a tab does. */
  const selectOperation = useCallback(
    (op: OperationSpec) => {
      setOperation(op);
      setPrefill(null);
      setCopiedFrom(null);
      setRecord(null);
      setTab("operations");
      setView("operation");
      setRoute("api");
    },
    [setOperation, setPrefill, setCopiedFrom, setRecord, setTab, setView, setRoute],
  );

  const requestTabs = useRequestTabs({
    route,
    current,
    spec,
    operation,
    entries,
    hasUnsent: drafts.hasUnsent,
    openEntry,
    selectOperation,
    goLibrary,
    clearResponse,
    scratch: { requests: scratch.state.requests, loaded: scratch.loaded, onScreen: scratch.active },
    showScratch,
  });

  /** Remove a scratch request, with its tab and its last answer. */
  const removeScratch = useCallback(
    (id: string) => {
      const next = scratch.remove(id);
      clearResponse({ owner: scratchOwner(id) });
      if (!next.requests.length) setRecord(null);
    },
    [scratch, clearResponse, setRecord],
  );

  /** The open API's four views, as the tabs under the top bar show them. */
  const section: ApiSection =
    view === "schema" ? "schemas" : view === "graph" ? "graph" : view === "document" ? "document" : "operations";

  /** Switching what the work area shows closes a recorded request that was open in it. */
  const showView = (next: typeof view) => {
    setRecord(null);
    setView(next);
  };

  const showSection = (next: ApiSection) => {
    if (route !== "api" || !spec) return;
    if (next === "operations") {
      if (tab === "schemas") {
        setTab("operations");
        setQuery("");
      }
      showView("operation");
    } else if (next === "schemas") {
      if (tab !== "schemas") setQuery("");
      setTab("schemas");
      showView("schema");
    } else {
      showView(next);
    }
  };

  /** The Graph section's tree, rooted at an operation: everything it sends and returns. */
  const showPayloadTree = (operationId: string) => {
    setGraphFocus(operationId);
    setGraphMode("tree");
    showSection("graph");
  };

  const onTopTab = (next: TopTab) => {
    setShowSwitcher(false);
    if (next === "history") setRecord(null);
    nav.goTop(next);
  };

  useShortcuts({
    send: () => {
      // A recorded request has no Send; the shortcut mustn't reach the editor hidden behind it.
      if (record) return;
      const target = sendTargetFor(route);
      if (target === "scratch") void doScratchSend();
      else if (target === "operation") void doSend();
    },
    openAdd: () => setShowOpen(true),
    newRequest: newScratch,
    openSwitcher: () => {
      if (entries.length) setShowSwitcher(true);
    },
    openEnvironments: () => setShowEnvs(true),
    goLibrary,
    toggleInspector: () => patchSettings({ inspectorOpen: !settings.inspectorOpen }),
    showSection,
    openSettings: () => nav.openSettings(),
    toggleTheme: () => patchSettings({ dark: !settings.dark }),
    closeDialogs: closeOnEscape,
    toggleConsole,
    copyCurl: () => {
      if (route !== "api" || view !== "operation" || record) return;
      void copyCurl();
    },
    requestTab: (action) => {
      // Only where the tabs are on screen, and never from behind a dialog.
      if ((route !== "api" && route !== "scratch") || showOpen || showEnvs || showRun || showOAuth || showSwitcher || showPublish) return;
      if (action === "next") requestTabs.next();
      else if (action === "previous") requestTabs.previous();
      else if (requestTabs.activeKey) requestTabs.close(requestTabs.activeKey);
    },
  });

  /** The request on screen, as cURL, on the clipboard. False when there's nothing to copy. */
  const copyCurl = async (): Promise<boolean> => {
    const command = await curlCommand();
    if (!command) return false;
    try {
      await navigator.clipboard.writeText(command);
      return true;
    } catch {
      return false;
    }
  };

  /** Jump to an operation by id from a schema view. */
  const showOperation = (id: string) => {
    const found = spec?.operations.find((op) => op.id === id);
    if (found) {
      setOperation(found);
      setPrefill(null);
      setCopiedFrom(null);
      setRecord(null);
      setTab("operations");
      setView("operation");
    }
  };

  const journey = useMockJourney({
    session,
    updateSession,
    entries,
    setEntries,
    current,
    setCurrent,
    setServer,
    spec,
    operation,
    server,
    route,
    openEntry,
    showOperation,
    doSend,
    onMocksChanged: () => void mocks.refresh(),
  });

  /** Ask for the mock key by hand only when Spec0 couldn't provide it. */
  const askForMockKey = useMockKey({ session, current, targetingMock, setEntries, setCurrent });

  const openSpec0 = () => void openInBrowser(session?.appUrl ?? DEFAULT_APP_URL);

  const showGraph = view === "graph";
  const showDocument = view === "document";
  const inspectorVisible = settings.inspectorOpen && !showGraph && !showDocument;
  const onApi = route === "api" && Boolean(spec);
  const onScratch = route === "scratch";
  const onHistory = route === "history";
  const showSidebar = view === "operation" || view === "schema";
  const openNetworkFor = () => nav.openSettings("network", { host: hostOf(interpolate(server, vars)) });

  /** What the chat panel's @ menu can attach: built when the menu opens, not on every render. */
  const chatMentions = useCallback(
    () =>
      mentionChoices({
        api:
          route === "api" && spec
            ? { title: spec.title || current?.title || "Untitled API", operations: spec.operations, current: operation }
            : null,
        history: requests,
        collections: collections.collections,
        runsFor: collections.runLogs.runsFor,
      }),
    [route, spec, current, operation, requests, collections.collections, collections.runLogs.runsFor],
  );

  /** What's open, for the note a chat starts with and the suggestions in an empty chat. */
  const chatContext = useCallback((): StudioContext => {
    const onApiNow = route === "api" && spec;
    const selected = route === "collections" ? collections.selected : null;
    return {
      api: onApiNow ? { title: spec.title || current?.title || "Untitled API", version: spec.version || undefined } : null,
      operation:
        onApiNow && operation ? { method: operation.method, path: operation.path, summary: operation.summary } : null,
      collection: selected
        ? {
            name: selected.name,
            steps: selected.steps.length,
            lastRun: runOutcome(collections.runLogs.runsFor(selected.id)[0]),
          }
        : null,
    };
  }, [route, spec, current, operation, collections.selected, collections.runLogs]);

  /** Show a collection, or a run, that the agent made through Studio's tools. */
  const { select: selectCollection, collections: collectionList, runLogs } = collections;
  const openFromChat = useCallback(
    (link: StudioLink) => {
      const found =
        collectionList.find((c) => c.id === link.collection) ?? collectionList.find((c) => c.name === link.collection);
      setRoute("collections");
      if (!found) return;
      selectCollection(found.id);
      if (link.runId) runLogs.show(found.id, link.runId);
    },
    [collectionList, selectCollection, runLogs, setRoute],
  );

  // The status bar's run indicator and the run notices open a collection's runs.
  useEffect(() => {
    setOpenRunHandler((collectionId, runId) => {
      setRoute("collections");
      selectCollection(collectionId);
      runLogs.show(collectionId, runId);
    });
    return () => setOpenRunHandler(null);
  }, [selectCollection, runLogs, setRoute]);

  // A run the developer started finishes while they're still on that
  // collection: show them its log. Runs an agent started, or ones that finish
  // while the developer is elsewhere, only get a notice.
  const watching = useRef({ route, collectionId: collections.selected?.id ?? null });
  watching.current = { route, collectionId: collections.selected?.id ?? null };
  useEffect(() => {
    let seen = runNotices()[0]?.runId;
    return subscribeRunActivity(() => {
      const latest = runNotices()[0];
      if (!latest || latest.runId === seen) return;
      seen = latest.runId;
      if (showLogWhenFinished(latest, watching.current)) runLogs.show(latest.collectionId, latest.runId);
    });
  }, [runLogs]);

  return (
    <div
      className="app"
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
    >
      <input
        ref={fileInput}
        type="file"
        accept=".yaml,.yml,.json"
        style={{ display: "none" }}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void file.text().then((text) => ingest(text, file.name, { kind: "file", ref: file.name }));
        }}
      />

      <TitleBar
        onHome={goLibrary}
        topTab={nav.topTab}
        onTopTab={onTopTab}
        session={session}
        insecureHosts={connection.trusted.some((t) => t.insecure)}
        envFile={envFile}
        onSelectEnvironment={(activeId) => saveEnvFile({ ...envFile, activeId })}
        onEditEnvironments={() => setShowEnvs(true)}
        onOpenAccount={() => nav.openSettings("account")}
        onSignIn={openSignIn}
        settingsOpen={route === "settings"}
        onOpenSettings={() => nav.openSettings()}
        localMocks={localMocks.count}
        bell={{
          onStudioUpdate: updater.show,
          onApiUpdate: (entryId) => {
            const entry = entries.find((row) => row.id === entryId);
            if (entry) void applyUpdate(entry);
          },
          onOpenMcp: () => onTopTab("mcp"),
        }}
      />

      {/* The page on the left, the agent chat docked on the right. The page
          shrinks next to the chat rather than sitting under it. */}
      <div className="app-body">
        <div className="app-main">
          <RunNotices />
          {(onApi || onScratch) && (
            <RequestTabs
              tabs={requestTabs.tabs}
              activeKey={requestTabs.activeKey}
              entries={entries}
              scratch={scratch.state.requests}
              hasUnsent={drafts.hasUnsent}
              onActivate={requestTabs.activate}
              onClose={requestTabs.close}
              onNew={newScratch}
            />
          )}
          {onApi && (
            <ApiBar
              kind="api"
              title={spec!.title || current?.title || "Untitled API"}
              version={spec!.version}
              source={current?.source.kind}
              converted={spec!.converted}
              mock={
                current && (current.mockUrl || journeyAvailable(targetOf(current, session?.apiUrl ?? DEFAULT_API_URL)))
                  ? {
                      has: Boolean(current.mockUrl),
                      onOpen: () => journey.start(entries.find((entry) => entry.id === current.id) ?? current),
                    }
                  : null
              }
              localMock={
                current && localMocks.available
                  ? {
                      port: localMockPort,
                      busy: localMocks.busy === current.id,
                      error: localMocks.error?.id === current.id ? localMocks.error.message : null,
                      onStart: () => void localMocks.start(current),
                      onStop: () => void localMocks.stop(current.id),
                    }
                  : null
              }
              section={section}
              onSection={showSection}
              onGoLibrary={goLibrary}
              onSwitchApi={() => setShowSwitcher(true)}
              onRun={() => setShowRun(true)}
              inspectorOpen={settings.inspectorOpen}
              onToggleInspector={() => patchSettings({ inspectorOpen: !settings.inspectorOpen })}
            />
          )}
          {onScratch && (
            <ApiBar
              kind="scratch"
              onGoLibrary={goLibrary}
              inspectorOpen={settings.inspectorOpen}
              onToggleInspector={() => patchSettings({ inspectorOpen: !settings.inspectorOpen })}
            />
          )}

          {route === "settings" ? (
            <>
              <SettingsView
                section={nav.settingsSection}
                onOpenMcp={() => onTopTab("mcp")}
                onSection={nav.setSettingsSection}
                content={{
                  account: (
                    <AccountSettings
                      session={session}
                      onSignIn={openSignIn}
                      onBrowseCatalog={openCatalog}
                      onSignOut={() => updateSession(null)}
                      onOpenSpec0={() => void openInBrowser(session?.appUrl ?? "")}
                    />
                  ),
                  network: (
                    <NetworkSettings
                      settings={connection}
                      onSave={saveConnectionSettings}
                      jar={
                        nav.lastApisRoute === "scratch"
                          ? { id: SCRATCH_API_ID, title: "Scratch" }
                          : current
                            ? { id: current.id, title: current.title }
                            : null
                      }
                      suggestHost={nav.suggestHost}
                    />
                  ),
                  updates: <UpdateSettings updater={updater} />,
                  about: <AboutSettings version={updater.version} />,
                  appearance: (
                    <AppearanceSettings
                      dark={settings.dark}
                      onDark={(dark) => patchSettings({ dark })}
                      inspectorOpen={settings.inspectorOpen}
                      onInspectorOpen={(inspectorOpen) => patchSettings({ inspectorOpen })}
                    />
                  ),
                  agent: <AgentChatSettings />,
                  data: <DataSettings historyCount={requests.length} onClearHistory={clearHistory} />,
                }}
              />
            </>
          ) : route === "collections" ? (
            <>
              <CollectionsView api={collections} entries={entries} onGoLibrary={goLibrary} onDescribe={describe.fromCollection} />
            </>
          ) : route === "mocks" ? (
            <>
              <MocksView
                signedIn={Boolean(session)}
                orgName={session?.orgName}
                mocks={mocks.mocks}
                loading={mocks.loading}
                error={mocks.error}
                onRefresh={() => void mocks.refresh()}
                onSignIn={openSignIn}
                onCreate={journey.startPicking}
                keys={mocks.keys}
                onLoadKey={mocks.loadKey}
                onRegenerateKey={(id) => void mocks.regenerateKey(id)}
                local={{
                  available: localMocks.available,
                  entries,
                  running: localMocks.running,
                  busy: localMocks.busy,
                  error: localMocks.error,
                  invalid: localMocks.invalid,
                  onInvalid: localMocks.setInvalid,
                  onStart: (entry) => void localMocks.start(entry),
                  onStop: (id) => void localMocks.stop(id),
                }}
              />
            </>
          ) : route === "mcp" ? (
            <>
              <McpView signedIn={Boolean(session)} />
            </>
          ) : onHistory ? (
            <>
              <HistoryView
                entries={log}
                specFor={specFor}
                onCopy={copyRecord}
                onClear={clearHistory}
                onAddToCollection={(entry, position, entrySpec) => collections.openRecordMenu(position, entry, entrySpec)}
              />
            </>
          ) : onScratch ? (
            <>
              <ScratchView
                requests={scratch.state.requests}
                request={scratch.active}
                onChange={scratch.update}
                onSelect={showScratch}
                onNew={newScratch}
                onDuplicate={(id) => void scratch.duplicate(id)}
                onRemove={removeScratch}
                onAddToCollection={(request, position) => collections.openScratchMenu(position, request)}
                onDescribe={describe.fromScratch}
                vars={vars}
                sending={sending}
                onSend={() => void doScratchSend()}
                history={scratchHistory}
                onOpenRecord={setRecord}
                record={
                  record
                    ? {
                        id: record.id,
                        view: (
                          <HistoryDetail
                            key={record.id}
                            entry={record}
                            spec={null}
                            onCopy={copyRecord}
                            onClose={() => setRecord(null)}
                            onAddToCollection={(entry, position) => collections.openRecordMenu(position, entry, null)}
                          />
                        ),
                      }
                    : null
                }
                notice={
                  copiedFrom && <CopiedNote at={copiedFrom} onDismiss={() => setCopiedFrom(null)} />
                }
                inspector={
                  settings.inspectorOpen && (
                    <section className="pane response">
                      <Inspector
                        result={result}
                        validation={null}
                        error={requestError}
                        curl={curl}
                        noSchema
                        showHook={false}
                        onDismissHook={() => {}}
                      />
                    </section>
                  )
                }
              />
            </>
          ) : !onApi ? (
            <Library
              entries={entries}
              onOpen={(entry) => void openEntry(entry)}
              onRemove={(entry) =>
                void removeEntry(entry).then(() => {
                  drafts.forgetApi(entry.id);
                  requestTabs.forgetApi(entry.id);
                })
              }
              onRename={(entry, title) => void library.renameEntry(entry.id, title).then(setEntries)}
              onRefresh={(entry) => void refreshEntry(entry)}
              onAdd={(tab) => (tab ? openAddAt(tab) : setShowOpen(true))}
              connected={Boolean(session)}
              onCheckUpdates={() => void checkForUpdates()}
              onApplyUpdate={(entry) => void applyUpdate(entry)}
              onRefreshMock={session ? (entry) => void doRefreshMock(entry) : undefined}
              onMock={journey.start}
              localMock={
                localMocks.available
                  ? {
                      running: localMocks.running,
                      busy: localMocks.busy,
                      error: localMocks.error,
                      onStart: (entry) => void localMocks.start(entry),
                      onStop: (id) => void localMocks.stop(id),
                    }
                  : undefined
              }
              checking={checking}
              syncReport={syncReport}
              onDismissReport={() => setSyncReport(null)}
              onTrySample={() => void ingest(SAMPLE_SPEC, SAMPLE_NAME, { kind: "sample", ref: "sample" })}
              onOpenScratch={() => showScratch()}
              onNewRequest={newScratch}
              scratchCount={scratch.state.requests.length}
              dragging={dragging}
              busy={loading}
              error={loadError}
            />
          ) : (
            <>
              <div className="panes" id={API_PANEL_ID} role="tabpanel" aria-labelledby={`api-tab-${section}`}>
                {showSidebar && (
                <Sidebar
                  spec={spec!}
                  tab={view === "schema" ? "schemas" : tab === "history" ? "history" : "operations"}
                  onTabChange={(next) => {
                    setTab(next);
                    setQuery("");
                  }}
                  query={query}
                  onQueryChange={setQuery}
                  selectedOperation={operation?.id ?? null}
                  onSelectOperation={(op) => {
                    setOperation(op);
                    setPrefill(null);
                    setCopiedFrom(null);
                    showView("operation");
                  }}
                  selectedSchema={schemaName}
                  onSelectSchema={(name) => {
                    setSchemaName(name);
                    showView("schema");
                  }}
                  history={apiLog}
                  selectedRecord={record?.id ?? null}
                  onOpenRecord={setRecord}
                  onOpenAllHistory={openHistory}
                  unsent={drafts.unsentOperations}
                  onOperationMenu={(op, position) =>
                    current &&
                    collections.openOperationMenu(position, {
                      entry: current,
                      spec: spec!,
                      op,
                      // The operation on screen is added as it's filled in, aimed where it's aimed.
                      editor:
                        op.id === operation?.id && view === "operation" && !record
                          ? { values: currentValues(), address: server, mockUrl, auth }
                          : null,
                    })
                  }
                />
                )}

                <div className="workarea">
                  {record && (
                    <HistoryDetail
                      key={record.id}
                      entry={record}
                      spec={spec}
                      onCopy={copyRecord}
                      onClose={() => setRecord(null)}
                      onAddToCollection={(entry, position) => collections.openRecordMenu(position, entry, spec)}
                    />
                  )}
                  {!record && (
                  <>
                  {showDocument && (
                    <DocumentView
                      text={docText}
                      converted={
                        spec!.converted ? { text: openapiText(spec!), notes: spec!.converted.notes } : null
                      }
                      dark={settings.dark}
                      tab={docTab}
                      onTabChange={setDocTab}
                      git={git}
                      consumers={consumers}
                      onOpenConsumers={() => {
                        const apiId = current ? apiIdFromRef(current.source.ref) : null;
                        if (apiId) void openInBrowser(consumersUrl(session?.appUrl ?? "", apiId));
                      }}
                      publishBlockedReason={
                        canPublish(current?.source) ? null : whyNotPublishable(current?.source)
                      }
                      onPublish={startPublish}
                    />
                  )}

                  {showGraph && (
                    <GraphView
                      spec={spec!}
                      focus={graphFocus}
                      onFocus={setGraphFocus}
                      mode={graphMode}
                      onMode={setGraphMode}
                      direction={treeDirection}
                      onDirection={setTreeDirection}
                      panelWidth={settings.graphPanel}
                      onPanelWidth={(graphPanel) => patchSettings({ graphPanel })}
                      onSelectOperation={showOperation}
                    />
                  )}

                  {view === "operation" &&
                    (operation ? (
                      <>
                        <UrlBar
                          op={operation}
                          targets={targets}
                          specServers={spec!.servers}
                          mockUrl={mockUrl}
                          value={server}
                          onChange={setServer}
                          vars={vars}
                          sending={sending}
                          onSend={() => void doSend()}
                          onSaveTarget={saveTarget}
                          unverified={unverifiedTarget}
                          onOpenConnection={openNetworkFor}
                          envSkew={envVersionSkew}
                          onCopyCurl={copyCurl}
                          onAddToCollection={(position) =>
                            current &&
                            collections.openOperationMenu(position, {
                              entry: current,
                              spec: spec!,
                              op: operation,
                              editor: { values: currentValues(), address: server, mockUrl, auth },
                            })
                          }
                        />
                        {askForMockKey && (
                          <MockKeyBar
                            apiName={current?.title ?? "this API"}
                            onSave={(key) => void saveMockKey(key)}
                          />
                        )}
                        {copiedFrom && (
                          <CopiedNote at={copiedFrom} onDismiss={() => setCopiedFrom(null)} />
                        )}
                        <div className="split">
                          <section className="pane request">
                            <OperationView
                              key={drafts.editorKey}
                              spec={spec!}
                              op={operation}
                              auth={auth}
                              onAuthChange={setAuth}
                              onValuesChange={onValuesChange}
                              prefill={prefill}
                              draft={drafts.draft}
                              onEditorChange={drafts.onEditorChange}
                              unsent={
                                drafts.unsent
                                  ? {
                                      onDiscard: () => {
                                        setPrefill(null);
                                        setCopiedFrom(null);
                                        drafts.discard();
                                      },
                                    }
                                  : null
                              }
                              onConfigureOAuth={(schemeName) => setShowOAuth({ prefill: schemeName })}
                              onShowPayloadTree={() => showPayloadTree(operation.id)}
                              oauthStatus={
                                current?.oauth
                                  ? { ok: Boolean(oauthToken?.accessToken), label: describeExpiry(oauthToken) }
                                  : null
                              }
                            />
                          </section>
                          {inspectorVisible && (
                            <section className="pane response">
                              <Inspector
                                result={result}
                                validation={validation}
                                error={requestError}
                                sentTo={sentTo}
                                schemaName={
                                  result && operation
                                    ? declaredSchemaName(declaredResponse(operation.responses, result.status)?.schema)
                                    : null
                                }
                                onShowSchema={(name) => {
                                  setSchemaName(name);
                                  showView("schema");
                                }}
                                restored={
                                  restored
                                    ? { sentAt: restored.sentAt, editedSince: drafts.editedSince(restored.fingerprint) }
                                    : null
                                }
                                onSaveBody={(type) => void saveResponseBody(type)}
                                mockStale={mockBehind && targetingMock}
                                onRefreshMock={
                                  session && current?.mockServerId
                                    ? () => void doRefreshMock()
                                    : undefined
                                }
                                showHook={!hookDismissed && !session}
                                onDismissHook={() => setHookDismissed(true)}
                              />
                            </section>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="empty">
                        <p>This spec declares no operations.</p>
                      </div>
                    ))}

                  {view === "schema" &&
                    (schemaName ? (
                      <SchemaView
                        spec={spec!}
                        name={schemaName}
                        onSelectSchema={(name) => {
                          setSchemaName(name);
                          setTab("schemas");
                          setView("schema");
                        }}
                        onSelectOperation={showOperation}
                      />
                    ) : (
                      <div className="empty">
                        <p>This spec declares no component schemas.</p>
                      </div>
                    ))}
                  </>
                  )}
                </div>
              </div>
            </>
          )}
          <StatusBar
            envName={activeEnv?.name ?? null}
            onEditEnvironments={() => setShowEnvs(true)}
            localMocks={localMocks.count}
            onOpenMocks={() => onTopTab("mocks")}
            last={result ? { status: result.status, ms: result.ms, verdict: validation?.status ?? null } : null}
          />
        </div>
        <AgentChatPanel
          mentionChoices={chatMentions}
          studioContext={chatContext}
          onOpenInStudio={openFromChat}
          onOpenSettings={() => nav.openSettings("agent")}
        />
      </div>

      {showSwitcher && (
        <ApiSwitcher
          entries={entries}
          currentId={current?.id ?? null}
          onPick={(entry) => {
            setShowSwitcher(false);
            void openEntry(entry);
          }}
          onGoLibrary={goLibrary}
          onAddApi={() => {
            setShowSwitcher(false);
            setShowOpen(true);
          }}
          onClose={() => setShowSwitcher(false)}
        />
      )}

      {showOAuth && current && spec && (
        <OAuthDialog
          config={current.oauth ?? null}
          token={oauthToken}
          schemes={spec.securitySchemes}
          prefillFrom={showOAuth.prefill}
          varNames={Object.keys(vars)}
          activeEnvName={activeEnv?.name ?? null}
          busy={oauthBusy}
          error={oauthError}
          onSave={(config) => {
            void library.setOAuth(current.id, config).then((next) => {
              setEntries(next);
              setCurrent(next.find((entry) => entry.id === current.id) ?? current);
            });
          }}
          onAcquire={(config) => void acquireToken(config)}
          onClear={clearToken}
          onClose={() => {
            setShowOAuth(null);
            setOauthError(null);
          }}
        />
      )}

      {showRun && spec && (
        <RunDialog
          tags={spec.tags}
          operations={spec.operations}
          vars={vars}
          target={interpolate(server, vars)}
          running={runningOp !== null}
          results={runResults}
          current={runningOp}
          onRun={(operations, options, scope) => void runOperations(operations, options, scope)}
          onCancel={cancelRun}
          onCopyReport={() =>
            void navigator.clipboard.writeText(
              toMarkdown(runResults, {
                title: spec.title,
                target: interpolate(server, vars),
                scope: runScope,
              }),
            )
          }
          onClose={() => setShowRun(false)}
        />
      )}

      {showPublish && current && spec && (
        <PublishDialog
          signedIn={Boolean(session)}
          onSignIn={() => {
            setShowPublish(false);
            openSignIn();
          }}
          title={spec.title || current.title}
          version={spec.version}
          text={spec.converted ? openapiText(spec) : docText}
          convertedFrom={spec.converted?.from}
          git={git}
          teams={teams}
          teamsError={teamsError}
          busy={publishing}
          result={publishResult}
          error={publishError}
          onPublish={(body) => void doPublish(body)}
          onOpenPublished={(id) => void openInBrowser(apiUrl(session?.appUrl ?? "", id))}
          onClose={() => setShowPublish(false)}
        />
      )}

      {showEnvs && (
        <EnvironmentsDialog
          file={envFile}
          onSave={saveEnvFile}
          onClose={() => setShowEnvs(false)}
        />
      )}

      {showOpen && (
        <OpenDialog
          initialSource={openTab ?? undefined}
          mode={openMode}
          onBrowse={() => setOpenMode("add")}
          session={session}
          onSession={updateSession}
          onOpenFile={() => void openFile()}
          onOpenUrl={(url) => void addFromUrl(url)}
          onOpenSpec0={(text, name, source, mock) => {
            void ingest(text, name, { kind: "spec0", ref: source }, mock);
          }}
          onTrySample={() => void ingest(SAMPLE_SPEC, SAMPLE_NAME, { kind: "sample", ref: "sample" })}
          onClose={closeOpen}
        />
      )}

      {journey.open && (
        <MockJourneyDialog
          mode={journey.open}
          state={journey.state}
          view={journey.view}
          orgName={session?.orgName ?? null}
          entries={entries}
          apiUrl={session?.apiUrl ?? DEFAULT_API_URL}
          cliAvailable={journey.cliAvailable}
          retargeted={journey.retargeted}
          rebuildLines={journey.rebuildLines}
          onPick={journey.start}
          onAddApi={() => {
            journey.close();
            setShowOpen(true);
          }}
          onConnect={(how) => void journey.connect(how)}
          onChooseTeam={journey.chooseTeam}
          onRetryTeams={journey.retryTeams}
          onPublish={(name, version) => void journey.publish(name, version)}
          onCreateMock={() => void journey.makeMock()}
          onSaveKey={(key) => void journey.saveKey(key)}
          onRebuild={() => void journey.rebuild()}
          onRegenerateKey={() => void journey.regenerateKey()}
          onSendTest={() => void journey.sendTest()}
          onOpenSpec0={openSpec0}
          onOpenApiOnSpec0={
            journey.state.apiId && session
              ? () => void openInBrowser(apiUrl(session.appUrl, journey.state.apiId!))
              : null
          }
          onClose={journey.close}
        />
      )}

      {collections.naming && (
        <NameDialog
          key={`${collections.naming.title}|${collections.naming.initial}`}
          state={collections.naming}
          onClose={collections.closeNaming}
        />
      )}
      {describe.describing && (
        <DescribeSpecDialog
          samples={describe.describing.samples}
          collectionName={describe.describing.collection?.name}
          onClose={describe.close}
          onSave={describe.save}
        />
      )}
      <AddToCollectionMenu
        state={collections.addMenu}
        collections={collections.collections}
        onClose={collections.closeAddMenu}
      />
      <AddedToast
        note={route === "collections" ? null : collections.added}
        onOpen={(id) => {
          collections.select(id);
          collections.dismissAdded();
          setRoute("collections");
        }}
        onDismiss={collections.dismissAdded}
      />
      <UpdateDialog updater={updater} />
      <DeepLinkDialog links={deepLinks} />
      <McpHost />
      <ConsolePanel
        onOpenRun={(collectionId, runId) => {
          collections.select(collectionId);
          collections.runLogs.show(collectionId, runId);
          setRoute("collections");
        }}
      />
    </div>
  );
}
