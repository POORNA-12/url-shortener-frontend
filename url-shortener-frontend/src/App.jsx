import { useEffect, useRef, useState } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [shortUrls, setShortUrls] = useState([]);
  const [loading, setLoading] = useState(false);

  // pagination
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // delete modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItem, setDeleteItem] = useState(null);

  const containerRef = useRef(null);

  const fetchUrls = async (pageNumber) => {
    try {
      const res = await fetch(
        `http://localhost:8000/api/urls/?page=${pageNumber}&limit=2`
      );
      const data = await res.json();

      if (res.ok) {
        setShortUrls((prev) =>
          pageNumber === 1 ? data.results : [...prev, ...data.results]
        );
        setHasNext(data.has_next);
      }
    } catch {
      console.error("Fetch failed");
    }
  };

  useEffect(() => {
    fetchUrls(1);
  }, []);

  const handleScroll = () => {
    const el = containerRef.current;
    if (
      el.scrollTop + el.clientHeight >= el.scrollHeight - 5 &&
      hasNext &&
      !loadingMore
    ) {
      loadMore();
    }
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const next = page + 1;
    await fetchUrls(next);
    setPage(next);
    setLoadingMore(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url) return;

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/shorten/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (res.ok) {
        const extractedCode = data.short_url
          .split("/")
          .filter(Boolean)
          .pop();

        setShortUrls((prev) => [
          {
            original: url,
            short: data.short_url,
            code: extractedCode,
          },
          ...prev.slice(0, 1),
        ]);

        setUrl("");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (item) => {
    setDeleteItem(item);
    setShowDeleteModal(true);
  };

  const confirmDelete = async () => {
    try {
      await fetch(
        `http://localhost:8000/api/urls/${deleteItem.code}/`,
        { method: "DELETE" }
      );

      setShortUrls((prev) =>
        prev.filter((u) => u.short !== deleteItem.short)
      );
    } finally {
      setShowDeleteModal(false);
      setDeleteItem(null);
    }
  };

  return (
    <>
      {/* MAIN LAYOUT */}
      <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-center py-16">
        <div className="max-w-7xl mx-auto w-full px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">

            {/* LEFT – HERO */}
            <div className="max-w-xl space-y-6">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-800 leading-tight">
                Shorten URLs.
                <br />
                Share Faster.
              </h1>

              <p className="text-lg text-slate-600">
                A fast and simple URL shortener.
              </p>

              <ul className="space-y-3 text-base text-slate-700">
                <li className="flex items-center gap-3">
                  <span className="text-xl">⚡</span>
                  <span>Instant link shortening</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-xl">🔒</span>
                  <span>Secure redirects</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="text-xl">📊</span>
                  <span>Analytics ready</span>
                </li>
              </ul>
            </div>

            {/* RIGHT – CARD */}
            <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 lg:p-10">
              <h2 className="text-2xl font-semibold text-center mb-6 text-slate-800">
                URL Shortener
              </h2>

              <form
                onSubmit={handleSubmit}
                className="flex flex-col sm:flex-row gap-3 mb-6"
              >
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Paste your long URL here..."
                  required
                  className="flex-1 px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {loading ? "Shortening..." : "Shorten"}
                </button>
              </form>

              <div
                ref={containerRef}
                onScroll={handleScroll}
                className="space-y-3 max-h-[220px] overflow-y-auto pr-1"
              >
                {shortUrls.slice(0, 2).map((item) => (
                  <div
                    key={item.code}
                    className="p-4 border rounded-xl bg-slate-50 flex justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 truncate">
                        {item.original}
                      </p>
                      <a
                        href={item.short}
                        target="_blank"
                        rel="noreferrer"
                        className="text-blue-600 text-sm break-all font-medium"
                      >
                        {item.short}
                      </a>
                    </div>

                    <button
                      onClick={() => handleDeleteClick(item)}
                      className="text-red-500 hover:text-red-700 text-lg shrink-0"
                    >
                      🗑️
                    </button>
                  </div>
                ))}

                {loadingMore && (
                  <p className="text-xs text-center text-slate-400">
                    Loading more...
                  </p>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* DELETE MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-xl shadow-xl w-[90%] max-w-sm p-6 text-center">
            <h3 className="text-lg font-semibold mb-3">
              Delete this URL?
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              This action cannot be undone.
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
