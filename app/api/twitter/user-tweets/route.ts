// app/api/twitter/user-tweets/route.ts

import { NextResponse } from "next/server";

const BEARER = process.env.TWITTER_BEARER_TOKEN!;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const rawUsername = searchParams.get("username");
  const rawPerTweet = searchParams.get("perTweet");

  
  if (!rawUsername) {
    return NextResponse.json(
      { error: "username parametresi zorunlu" },
      { status: 400 }
    );
  }

  
  const username = rawUsername.replace(/^@+/, "").trim();

  if (!username) {
    return NextResponse.json(
      { error: "Geçerli bir kullanıcı adı girilmedi" },
      { status: 400 }
    );
  }

  
  let perTweet = 5; 

  if (rawPerTweet) {
    const n = parseInt(rawPerTweet, 10);
    if (!Number.isNaN(n)) {
      perTweet = Math.min(Math.max(n, 1), 100);
    }
  }

  try {
  
    const userRes = await fetch(
      `https://api.twitter.com/2/users/by/username/${username}`,
      {
        headers: {
          Authorization: `Bearer ${BEARER}`,
        },
        cache: "no-store",
      }
    );

    if (!userRes.ok) {
      const text = await userRes.text();
      console.error("Twitter user error:", userRes.status, text);

      if (userRes.status === 429) {
        return NextResponse.json(
          {
            error:
              "Twitter rate limit aşıldı. Bir süre bekleyip tekrar deneyin.",
            detail: text,
          },
          { status: 429 }
        );
      }

      if (userRes.status === 404) {
        return NextResponse.json(
          {
            error: "Kullanıcı bulunamadı. Kullanıcı adını kontrol edin.",
            detail: text,
          },
          { status: 404 }
        );
      }

      return NextResponse.json(
        {
          error: "Twitter kullanıcı isteğinde hata oluştu.",
          detail: text,
        },
        { status: userRes.status }
      );
    }

    const userData = await userRes.json();
    const userId = userData.data.id;

   
    const tweetsRes = await fetch(
      `https://api.twitter.com/2/users/${userId}/tweets?max_results=${perTweet}&tweet.fields=created_at`,
      {
        headers: {
          Authorization: `Bearer ${BEARER}`,
        },
        cache: "no-store",
      }
    );

    if (!tweetsRes.ok) {
      const text = await tweetsRes.text();
      console.error("Twitter tweets error:", tweetsRes.status, text);

      if (tweetsRes.status === 429) {
        return NextResponse.json(
          {
            error:
              "Twitter rate limit aşıldı (Too Many Requests). Bir süre bekleyip tekrar deneyin.",
            detail: text,
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        {
          error: "Tweetler alınırken hata oluştu.",
          detail: text,
        },
        { status: tweetsRes.status }
      );
    }

    const tweetsData = await tweetsRes.json();

    return NextResponse.json({
      user: userData.data,
      tweets: tweetsData.data || [],
    });
  } catch (err) {
    console.error("Twitter route exception:", err);
    return NextResponse.json(
      { error: "Sunucu hatası", detail: String(err) },
      { status: 500 }
    );
  }
}
