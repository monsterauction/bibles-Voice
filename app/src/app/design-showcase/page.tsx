"use client";

export default function DesignShowcase() {
  const sampleText = `It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair.`;

  // Real leather texture URLs from texture libraries
  const textures = {
    darkBrownLeather: "https://images.unsplash.com/photo-1531685250784-7569952593d2?w=1200&q=90",
    blackLeather: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=90",
    tanLeather: "https://images.unsplash.com/photo-1603366615917-1fa6dad5c4fa?w=1200&q=90",
    burgundyLeather: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=1200&q=90",
    agedPaper: "https://images.unsplash.com/photo-1524578271613-d550eacf6090?w=1200&q=90",
    creamPaper: "https://images.unsplash.com/photo-1517842645767-c639042777db?w=1200&q=90",
    oldBook: "https://images.unsplash.com/photo-1589998059171-988d887df646?w=1200&q=90",
  };

  // STYLE A: Real Dark Brown Aged Leather
  const StyleA = () => (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="text-white text-xl mb-4 font-bold">STYLE A: Real Dark Brown Aged Leather</h3>
      <div
        style={{
          backgroundImage: `url("${textures.darkBrownLeather}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "8px",
          padding: "20px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.8)",
        }}
      >
        {/* Gold embossed frame */}
        <div
          style={{
            border: "3px solid #b8860b",
            borderRadius: "4px",
            padding: "3px",
            boxShadow: "inset 0 0 20px rgba(0,0,0,0.5)",
          }}
        >
          <div
            style={{
              border: "1px solid #daa520",
              background: "rgba(0,0,0,0.3)",
              borderRadius: "2px",
            }}
          >
            {/* Header on leather */}
            <div
              style={{
                padding: "32px",
                textAlign: "center",
                borderBottom: "2px solid #b8860b",
                background: "rgba(0,0,0,0.4)",
              }}
            >
              <h1
                style={{
                  color: "#daa520",
                  fontSize: "32px",
                  fontFamily: "Georgia, serif",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8), 0 0 10px rgba(218,165,32,0.3)",
                  letterSpacing: "3px",
                }}
              >
                A Tale of Two Cities
              </h1>
              <div style={{ color: "#b8860b", marginTop: "8px", fontStyle: "italic", fontSize: "14px" }}>
                Charles Dickens
              </div>
            </div>

            {/* Page - Real aged paper texture */}
            <div
              style={{
                backgroundImage: `url("${textures.agedPaper}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                padding: "48px",
                minHeight: "400px",
                margin: "16px",
                borderRadius: "2px",
                boxShadow: "inset 0 0 30px rgba(0,0,0,0.2), 0 4px 8px rgba(0,0,0,0.3)",
              }}
            >
              <p
                style={{
                  fontFamily: "Georgia, serif",
                  fontSize: "18px",
                  lineHeight: "2",
                  color: "#2a1810",
                  textAlign: "justify",
                  textShadow: "0 1px 0 rgba(255,255,255,0.5)",
                }}
              >
                {sampleText}
              </p>
              <div style={{ textAlign: "center", marginTop: "40px", color: "#5a4a3a", fontFamily: "Georgia, serif" }}>
                — Page 1 —
              </div>
            </div>

            {/* Controls on leather */}
            <div
              style={{
                padding: "20px",
                display: "flex",
                justifyContent: "center",
                gap: "16px",
                background: "rgba(0,0,0,0.4)",
                borderTop: "2px solid #b8860b",
              }}
            >
              <button style={{ background: "rgba(0,0,0,0.5)", border: "1px solid #b8860b", color: "#daa520", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
                ‹ Previous
              </button>
              <button style={{ background: "linear-gradient(180deg, #daa520, #b8860b)", border: "none", color: "#1a1000", padding: "14px 36px", fontFamily: "Georgia, serif", fontWeight: "bold", cursor: "pointer", borderRadius: "4px", boxShadow: "0 2px 8px rgba(218,165,32,0.4)" }}>
                ▶ Listen
              </button>
              <button style={{ background: "rgba(0,0,0,0.5)", border: "1px solid #b8860b", color: "#daa520", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
                Next ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // STYLE B: Real Black Leather
  const StyleB = () => (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="text-white text-xl mb-4 font-bold">STYLE B: Real Black Leather (Modern Executive)</h3>
      <div
        style={{
          backgroundImage: `url("${textures.blackLeather}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "12px",
          padding: "16px",
          boxShadow: "0 30px 100px rgba(0,0,0,0.9)",
        }}
      >
        {/* Chrome/silver frame */}
        <div
          style={{
            border: "2px solid #808080",
            borderRadius: "8px",
            background: "rgba(0,0,0,0.6)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1), inset 0 -1px 0 rgba(0,0,0,0.3)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "24px 32px",
              borderBottom: "1px solid #404040",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ color: "#666", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase" }}>
                NOW READING
              </div>
              <h1 style={{ color: "#e0e0e0", fontSize: "24px", fontWeight: "300", marginTop: "4px" }}>
                A Tale of Two Cities
              </h1>
            </div>
            <div style={{ color: "#c0c0c0", fontSize: "13px", background: "rgba(255,255,255,0.05)", padding: "8px 16px", borderRadius: "4px" }}>
              Chapter 1 of 45
            </div>
          </div>

          {/* Bright white page for contrast */}
          <div
            style={{
              background: "#ffffff",
              padding: "56px 64px",
              minHeight: "400px",
              margin: "16px",
              borderRadius: "4px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            }}
          >
            <p
              style={{
                fontFamily: "'Crimson Pro', Georgia, serif",
                fontSize: "19px",
                lineHeight: "1.9",
                color: "#1a1a1a",
                textAlign: "justify",
              }}
            >
              {sampleText}
            </p>
          </div>

          {/* Controls */}
          <div
            style={{
              padding: "20px 32px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: "1px solid #404040",
            }}
          >
            <button style={{ background: "transparent", border: "1px solid #505050", color: "#909090", padding: "12px 24px", cursor: "pointer", borderRadius: "4px" }}>
              Previous
            </button>
            <button style={{ background: "linear-gradient(180deg, #e0e0e0, #c0c0c0)", border: "none", color: "#0a0a0a", padding: "14px 40px", fontWeight: "600", cursor: "pointer", borderRadius: "6px", boxShadow: "0 2px 10px rgba(255,255,255,0.2)" }}>
              ▶ Listen
            </button>
            <button style={{ background: "transparent", border: "1px solid #505050", color: "#909090", padding: "12px 24px", cursor: "pointer", borderRadius: "4px" }}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // STYLE C: Real Tan/Cognac Leather
  const StyleC = () => (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="text-white text-xl mb-4 font-bold">STYLE C: Real Tan Cognac Leather (Warm Italian)</h3>
      <div
        style={{
          backgroundImage: `url("${textures.tanLeather}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "8px",
          padding: "18px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.7)",
        }}
      >
        {/* Stitched border effect */}
        <div
          style={{
            border: "3px double #8b5a2b",
            borderRadius: "4px",
            padding: "12px",
            background: "rgba(0,0,0,0.2)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "28px",
              textAlign: "center",
              borderBottom: "2px solid rgba(139,90,43,0.6)",
              background: "rgba(0,0,0,0.3)",
              borderRadius: "2px 2px 0 0",
            }}
          >
            <h1
              style={{
                color: "#f5e6d3",
                fontSize: "28px",
                fontFamily: "Georgia, serif",
                textShadow: "2px 2px 4px rgba(0,0,0,0.6)",
              }}
            >
              A Tale of Two Cities
            </h1>
            <div style={{ color: "#d4b896", marginTop: "8px", fontSize: "14px" }}>
              by Charles Dickens
            </div>
          </div>

          {/* Cream paper page */}
          <div
            style={{
              backgroundImage: `url("${textures.creamPaper}")`,
              backgroundSize: "cover",
              padding: "48px",
              minHeight: "400px",
              margin: "12px 0",
              boxShadow: "inset 0 0 40px rgba(0,0,0,0.15)",
            }}
          >
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "18px",
                lineHeight: "1.95",
                color: "#3d2817",
                textAlign: "justify",
                textIndent: "2em",
              }}
            >
              {sampleText}
            </p>
            <div style={{ textAlign: "center", marginTop: "40px", color: "#6b4423", fontFamily: "Georgia, serif" }}>
              Page 1
            </div>
          </div>

          {/* Controls */}
          <div
            style={{
              padding: "16px",
              display: "flex",
              justifyContent: "center",
              gap: "16px",
              background: "rgba(0,0,0,0.3)",
              borderRadius: "0 0 2px 2px",
            }}
          >
            <button style={{ background: "rgba(0,0,0,0.4)", border: "1px solid #a67c52", color: "#f5e6d3", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
              Previous
            </button>
            <button style={{ background: "linear-gradient(180deg, #d4a574, #a67c52)", border: "none", color: "#2a1a0f", padding: "14px 36px", fontFamily: "Georgia, serif", fontWeight: "bold", cursor: "pointer", borderRadius: "4px" }}>
              Listen Now
            </button>
            <button style={{ background: "rgba(0,0,0,0.4)", border: "1px solid #a67c52", color: "#f5e6d3", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  // STYLE D: Real Burgundy/Wine Leather
  const StyleD = () => (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="text-white text-xl mb-4 font-bold">STYLE D: Real Burgundy Wine Leather (Royal)</h3>
      <div
        style={{
          backgroundImage: `url("${textures.burgundyLeather}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "6px",
          padding: "16px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.8)",
        }}
      >
        {/* Gold ornate frame */}
        <div
          style={{
            border: "3px solid #c9a227",
            borderRadius: "4px",
            padding: "4px",
            background: "rgba(0,0,0,0.3)",
          }}
        >
          <div style={{ border: "1px solid #8b6914" }}>
            {/* Ornate header */}
            <div
              style={{
                padding: "32px",
                textAlign: "center",
                background: "rgba(0,0,0,0.5)",
                borderBottom: "2px solid #c9a227",
              }}
            >
              <div style={{ color: "#c9a227", fontSize: "28px", marginBottom: "12px" }}>❧</div>
              <h1
                style={{
                  color: "#c9a227",
                  fontSize: "30px",
                  fontFamily: "Georgia, serif",
                  letterSpacing: "4px",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.8)",
                }}
              >
                A TALE OF TWO CITIES
              </h1>
              <div style={{ color: "#a08020", marginTop: "12px", fontStyle: "italic" }}>
                Charles Dickens
              </div>
              <div style={{ color: "#c9a227", fontSize: "28px", marginTop: "12px" }}>❧</div>
            </div>

            {/* Page with gilded edge simulation */}
            <div style={{ background: "#c9a227", padding: "4px", margin: "12px" }}>
              <div
                style={{
                  background: "#fffef5",
                  padding: "48px 56px",
                  minHeight: "400px",
                }}
              >
                <p
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "18px",
                    lineHeight: "2",
                    color: "#2a1a0f",
                    textAlign: "justify",
                  }}
                >
                  <span style={{ fontSize: "52px", float: "left", lineHeight: "1", marginRight: "10px", color: "#8b1a1a", fontFamily: "Georgia, serif" }}>I</span>
                  t was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness.
                </p>
                <div style={{ textAlign: "center", marginTop: "40px", color: "#8b6914", fontStyle: "italic" }}>
                  — Page 1 of 384 —
                </div>
              </div>
            </div>

            {/* Controls */}
            <div
              style={{
                padding: "20px",
                display: "flex",
                justifyContent: "center",
                gap: "20px",
                background: "rgba(0,0,0,0.5)",
                borderTop: "2px solid #c9a227",
              }}
            >
              <button style={{ background: "transparent", border: "1px solid #c9a227", color: "#c9a227", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer" }}>
                ‹ Previous
              </button>
              <button style={{ background: "linear-gradient(180deg, #c9a227, #8b6914)", border: "none", color: "#1a0a05", padding: "14px 40px", fontFamily: "Georgia, serif", fontWeight: "bold", cursor: "pointer", boxShadow: "0 2px 10px rgba(201,162,39,0.4)" }}>
                ▶ Listen
              </button>
              <button style={{ background: "transparent", border: "1px solid #c9a227", color: "#c9a227", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer" }}>
                Next ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // STYLE E: Antique Book Cover
  const StyleE = () => (
    <div className="w-full max-w-4xl mx-auto">
      <h3 className="text-white text-xl mb-4 font-bold">STYLE E: Real Antique Book (Vintage Library)</h3>
      <div
        style={{
          backgroundImage: `url("${textures.oldBook}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          borderRadius: "4px",
          padding: "24px",
          boxShadow: "0 25px 80px rgba(0,0,0,0.8)",
        }}
      >
        <div
          style={{
            background: "rgba(30,20,10,0.85)",
            borderRadius: "4px",
            border: "2px solid #8b7355",
            boxShadow: "inset 0 0 50px rgba(0,0,0,0.5)",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "32px",
              textAlign: "center",
              borderBottom: "1px solid #6b5d4d",
            }}
          >
            <h1
              style={{
                color: "#d4c4a8",
                fontSize: "28px",
                fontFamily: "Georgia, serif",
                textShadow: "1px 1px 2px rgba(0,0,0,0.8)",
              }}
            >
              A Tale of Two Cities
            </h1>
            <div style={{ color: "#8b7355", marginTop: "8px", fontSize: "14px" }}>
              Charles Dickens • 1859
            </div>
          </div>

          {/* Aged paper page */}
          <div
            style={{
              backgroundImage: `url("${textures.agedPaper}")`,
              backgroundSize: "cover",
              padding: "48px",
              minHeight: "400px",
              margin: "16px",
              borderRadius: "2px",
              boxShadow: "0 2px 10px rgba(0,0,0,0.4)",
            }}
          >
            <p
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "18px",
                lineHeight: "2",
                color: "#2a1810",
                textAlign: "justify",
                textIndent: "2em",
              }}
            >
              {sampleText}
            </p>
            <div style={{ textAlign: "center", marginTop: "40px", color: "#5a4a3a", fontFamily: "Georgia, serif", fontSize: "14px" }}>
              — 1 —
            </div>
          </div>

          {/* Controls */}
          <div
            style={{
              padding: "20px",
              display: "flex",
              justifyContent: "center",
              gap: "16px",
              borderTop: "1px solid #6b5d4d",
            }}
          >
            <button style={{ background: "rgba(0,0,0,0.3)", border: "1px solid #8b7355", color: "#d4c4a8", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
              Previous
            </button>
            <button style={{ background: "linear-gradient(180deg, #8b7355, #6b5d4d)", border: "none", color: "#f5f0e6", padding: "14px 36px", fontFamily: "Georgia, serif", fontWeight: "bold", cursor: "pointer", borderRadius: "4px" }}>
              ▶ Listen
            </button>
            <button style={{ background: "rgba(0,0,0,0.3)", border: "1px solid #8b7355", color: "#d4c4a8", padding: "12px 28px", fontFamily: "Georgia, serif", cursor: "pointer", borderRadius: "4px" }}>
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-black p-8">
      <h1 className="text-4xl font-bold text-center mb-2 text-white">Real Leather Texture Mockups</h1>
      <p className="text-center text-neutral-400 mb-12">
        Using actual photographic leather and paper textures
      </p>

      <div className="space-y-24">
        <StyleA />
        <StyleB />
        <StyleC />
        <StyleD />
        <StyleE />
      </div>

      <div className="max-w-2xl mx-auto mt-20 p-8 bg-neutral-900 rounded-xl border border-neutral-700">
        <h2 className="text-xl font-bold mb-4 text-amber-500">Which style?</h2>
        <p className="text-neutral-300">Tell me which one (A-E) or what to change.</p>
        <p className="text-neutral-500 mt-4 text-sm">
          Note: For production, I can source higher-resolution seamless leather textures
          that tile perfectly, or we can use custom textures you provide.
        </p>
      </div>
    </div>
  );
}
