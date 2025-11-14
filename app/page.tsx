"use client";

import { useState } from "react";

type Tweet = {
  id: string;
  text: string;
  created_at?: string;
};

type User = {
  id: string;
  name: string;
  username: string;
};

export default function HomePage() {
  const [username, setUsername] = useState("");
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [perTweet,setperTweet] = useState(5);
  const [perTouched,setperTouched] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!username.trim()) return;

    try {
      setLoading(true);
      setError(null);
      setTweets([]);
      setUser(null);

      const res = await fetch(
        `/api/twitter/user-tweets?username=${encodeURIComponent(username.trim())}&perTweet=${perTweet}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Bilinmeyen hata");
      }

      setTweets(data.tweets || []);
      setUser(data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center px-4">
      <div className="max-w-xl w-full">
        
        <div className="border border-white/10 rounded-2xl p-6 md:p-8 bg-white/5 backdrop-blur-sm shadow-[0_0_40px_rgba(0,0,0,0.8)]">
          <div className="flex flex-col gap-6">
            
            <div>
              <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">
                Twitter Kullanıcı Analizi
              </h1>
              
            </div>

         
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="text-xs uppercase tracking-[0.18em] text-white/50">
                Kullanıcı adı
              </label>
              <div className="flex gap-2 items-center">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    onBlur={() => setTouched(true)}
                    placeholder="@kullaniciadi"
                    className="w-full bg-black border border-white/20 rounded-xl px-4 py-3 text-sm outline-none focus:border-white transition-colors placeholder:text-white/30"
                  />
                  
                  <div className="absolute left-0 right-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                </div>
                <button
                  type="submit"
                  className="px-4 md:px-5 py-3 text-xs md:text-sm font-medium border border-white rounded-xl bg-white text-black hover:bg-black hover:text-white transition-colors"
                >
                  Göster
                </button>
              </div>

              <label className="text-xs uppercase tracking-[0.18em] text-white/50">
                Tek Seferde Kaç tane tweet alınsın
              </label>

              <div className="flex gap-2 items-center">
                <div className="flex-1 relative">
                  <input
                    type="number"
                    value={perTweet}
                    onChange={(e) => setperTweet(Number(e.target.value))}
                    onBlur={() => setperTouched(true)}
                    
                    placeholder="@perTweet"
                    className="w-full bg-black border border-white/20 rounded-xl px-4 py-3 text-sm outline-none focus:border-white transition-colors placeholder:text-white/30"
                  />
                  
                  <div className="absolute left-0 right-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none" />
                </div>

                
              </div>



              {touched && !username.trim() && (
                <p className="text-xs text-white/50">
                  Bir kullanıcı adı yazman gerekiyor.
                </p>
              )}
            </form>

            
            <div className="border-t border-white/10 pt-4 mt-2 space-y-4">
              {loading && (
                <div className="text-xs md:text-sm text-white/70">
                  Tweetler getiriliyor…
                </div>
              )}

              {error && (
                <div className="text-xs md:text-sm text-white bg-white/10 border border-white/20 rounded-xl px-3 py-2">
                  Hata: {error}
                </div>
              )}

              {!loading && !error && user && (
                <div className="flex flex-col gap-1 text-xs md:text-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{user.name}</div>
                      <div className="text-white/50">@{user.username}</div>
                    </div>
                    <div className="text-[10px] uppercase tracking-[0.2em] text-white/40">
                      Son Tweetler
                    </div>
                  </div>
                </div>
              )}

              {!loading && !error && user && tweets.length === 0 && (
                <div className="text-xs md:text-sm text-white/60">
                  Bu kullanıcının tweet’i bulunamadı.
                </div>
              )}

              {!loading && !error && tweets.length > 0 && (
                <ul className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {tweets.map((t) => (
                    <li
                      key={t.id}
                      className="border border-white/10 rounded-xl px-3 py-2 text-xs md:text-sm bg-black"
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">
                        {t.text}
                      </p>
                      {t.created_at && (
                        <span className="block mt-2 text-[10px] text-white/40">
                          {new Date(t.created_at).toLocaleString("tr-TR")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}

              {!loading && !error && !user && (
                <div className="text-xs md:text-sm text-white/50">
                  Başlamak için bir Twitter kullanıcı adı yaz ve Enter’a bas.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
