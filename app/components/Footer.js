import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__top">
          <div>
            <div className="footer__brand-script">Baller Girls</div>
            <div className="footer__tag">Where sport becomes lifestyle</div>
          </div>
          <div className="footer__cols">
            <div className="footer__col">
              <h4>Explore</h4>
              <Link href="/">Home</Link>
              <Link href="/events">Events</Link>
              <Link href="/live">Live</Link>
              <Link href="/about">About</Link>
            </div>
            <div className="footer__col">
              <h4>Partner</h4>
              <Link href="/sponsors">Sponsorship</Link>
              <Link href="/events/goa-cup/register">Register a team</Link>
              <Link href="/events/goa-cup">Goa Cup</Link>
            </div>
            <div className="footer__col">
              <h4>Follow</h4>
              <a href="https://www.instagram.com/ballergirlss/" target="_blank" rel="noreferrer">
                Instagram
              </a>
              <a href="https://www.youtube.com/" target="_blank" rel="noreferrer">
                YouTube
              </a>
              <a href="https://www.twitch.tv/" target="_blank" rel="noreferrer">
                Twitch
              </a>
            </div>
          </div>
        </div>
        <div className="footer__bottom">
          <span>© {new Date().getFullYear()} Baller Girls · WeBall Sports Festival Series</span>
          <span>Presented by Shubhisha Sharma &amp; Aanchal Badola</span>
        </div>
      </div>
    </footer>
  );
}
