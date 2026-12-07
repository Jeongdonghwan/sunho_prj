import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPosts, postPath, postEncodedPath, ogKey } from '../../lib/blog';
import { OPEN_PAGES, inSitemap, pagePath } from '../../lib/data';
import { breadcrumbJsonLd, itemListJsonLd } from '../../lib/jsonld';
import { Actions, IconArrow, JsonLd } from '../../components/Common';
import { BRAND, shareMeta } from '../../lib/site';

const TITLE = process.env.WEBBLOG ? '고양·광명·서울 강서·구로·부평 변기막힘·하수구막힘·누수 | 선호환경' : `변기막힘·하수구·누수탐지 블로그 | ${BRAND}`;
const DESC = process.env.WEBBLOG ? '고양·광명·서울 강서·구로·인천·부천·시흥·김포·안산 변기막힘·하수구막힘·싱크대막힘·누수탐지 전체 글. 막힌 원인과 순서, 선호환경' : `변기막힘, 하수구막힘, 누수탐지를 부르기 전에 알아 둘 내용을 ${BRAND}이 글로 정리합니다.`;
export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: '/blog/', types: { 'application/rss+xml': '/rss.xml' } },
  ...shareMeta('blog', `${BRAND} 변기막힘·하수구·누수탐지 블로그`, { title: TITLE, description: DESC, url: '/blog/' }),
};

const fmt = (d: string) => d.replace(/-/g, '.');

export default function BlogIndex() {
  const posts = getPosts();
  if (!posts.length) notFound(); // 본 사이트 빌드에는 글이 없다 — 블로그는 WEBBLOG=1 서브도메인 빌드에서만 나간다
  // 글이 없을 때도 목록이 비지 않게 열린 대표 페이지로 이어 준다
  const hubs = OPEN_PAGES.filter((p) => inSitemap(p)).slice(0, 8);
  return (
    <main>
      <JsonLd data={[
        breadcrumbJsonLd([{ name: '홈', path: '/' }, { name: '블로그', path: '/blog/' }]),
        itemListJsonLd(posts.length
          ? posts.map((p) => ({ name: p.title, path: postEncodedPath(p), image: `/og/${encodeURIComponent(ogKey(p))}.jpg` }))
          : hubs.map((p) => ({ name: p.kw, path: `/${encodeURIComponent(p.slug)}/` }))),
      ]} />
      <div className="wrap content page-top">
        <p className="eyebrow dark">블로그</p>
        <h1 className="page-title">변기막힘·하수구·누수탐지 블로그</h1>
        <p className="prose-p">{DESC}</p>
        <section className="sec">
          <h2 className="area-h">최근 글</h2>
          {posts.length > 0 ? (
            <ol className="post-list">
              {posts.map((p) => (
                <li key={p.slug} data-reveal>
                  <Link href={postPath(p)}>
                    <span className="meta">{fmt(p.publishedAt)}</span>
                    <h3>{p.title}</h3>
                    <p>{p.description}</p>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <p className="prose-p">첫 글을 준비하고 있습니다. 그동안 아래 안내 페이지를 참고해 주세요.</p>
          )}
        </section>
        <section className="sec">
          <h2 className="area-h">지역별 안내 페이지</h2>
          <ul className="linklist">{hubs.map((p) => <li key={p.slug}><Link href={pagePath(p)}>{p.kw}<IconArrow /></Link></li>)}</ul>
          <Actions />
        </section>
      </div>
    </main>
  );
}
