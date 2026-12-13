import { getCollection } from 'astro:content';
export async function getStaticPaths() {
  const pages = await getCollection('spec');
  return pages.map((page) => ({
    params: { address: page.id },
    props: { body: page.body ?? '' },
  }));
}
export function GET({ props }: { props: { body: string } }) {
  return new Response(props.body, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
}
