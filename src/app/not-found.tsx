export default function NotFound() {
  return (
    <main className="paper">
      <h1>this question isn&rsquo;t in the paper.</h1>
      <p>That page doesn&rsquo;t exist. Everything starts from the home page.</p>
      <p><a className="btn" href={`${process.env.NEXT_PUBLIC_BASE_PATH}/`}>go to the home page</a></p>
    </main>
  );
}
