import { useState } from "react";
import { X, Search } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toggleSearchBar } from "../../store/slices/popupSlice";

const SearchOverlay = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isSearchBarOpen } = useSelector((state) => state.popup);

  if (!isSearchBarOpen) return null;

  // handleSearch
  const handleSearch = () => {
    if (searchQuery.trim() !== "") {
      dispatch(toggleSearchBar());
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };
  console.log("handleSearch type:", typeof handleSearch);
  return (
    <>
      <div className="flex inset-0 z-50">
        {/* GLASS Backdrop */}
        <div className="absolute inset-0 backdrop-blur-md bg-[hsla(var(--glass-bg))]">
          {/* Search Container */}
          <div className="relative z-10 animate-slide-in-top">
            <div className="glass-panel m-6 max-w-2xl ma-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-primary">
                  Search Products
                </h2>
                <button
                  onClick={() => dispatch(toggleSearchBar())}
                  className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
                >
                  <X className="w-5 h-5 text-primary" />
                </button>
              </div>

              <div className="relative">
                {/* search Icon Button */}
                <button
                  onClick={handleSearch}
                  className="absolute left-4 top1/2 transform -translate-t-1/2 w-5 h-5 text-muted-foreground"
                >
                  <Search className="text-white" />
                </button>

                {/* Input for search */}
                <input
                  type="text"
                  placeholder="Search for products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="e-full pl-12 pr-4 py-4 bg-secondary border border-border rounded-lg focus:outline--none text-foreground placeholder-muted-foreground"
                  autoCorrect
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default SearchOverlay;
