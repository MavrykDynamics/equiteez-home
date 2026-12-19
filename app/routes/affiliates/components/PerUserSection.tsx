/** Per user (`#per`): the 5,000-point figure and the pitch. */
export function PerUserSection() {
  return (
    <section aria-labelledby="per-h" className="sec per" id="per">
      <div className="w pgrid">
        <div className="pbig">
          <p className="fig num">5,000</p>
          <p className="figl">
            points per user you bring, up to $1,000 at Starter
          </p>
        </div>
        <div>
          <h2 id="per-h">Earn from every user you bring</h2>
          <p className="lede">
            You are paid from the trading fees each user you invited pays on the
            secondary market, and your cap per user rises with your tier. There
            is no cap at Elite.
          </p>
          <a
            className="pill"
            data-popup="affiliate"
            href="#join"
            style={{ marginTop: 28 }}
          >
            Get your link
          </a>
        </div>
      </div>
    </section>
  );
}
