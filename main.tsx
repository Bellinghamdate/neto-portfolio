import React, { useRef, useContext, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, MotionConfig, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { MessageCircle, ExternalLink, Code2 } from 'lucide-react';
import portrait from './duc-avatar.png';
import { ChatPanel, messenger } from './ChatPanel';
import gallery from './gallery.json';
import { TubesBackground } from './TubesBackground';
import { newestFirst, projects, type Project } from './projects';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import './style.css';

const bio = 'Mình là Trần Văn Đức, sinh ngày 20/10/2006, quê ở Thanh Hóa. Mình đang học làm web và muốn dùng góc nhỏ này để ghi lại từng dự án, từ ngày bắt tay vào làm.';
const socialProfiles: {name: string; url?: string; handle?: string}[] = [
  {name: 'Facebook', url: 'https://www.facebook.com/tran.uc.86377?locale=vi_VN'},
  {name: 'TikTok', url: 'https://www.tiktok.com/@ducno20_10'},
  {name: 'Discord', url: 'https://discord.com/channels/1451075124009766977/1451075126597521429/1575552223478550701'}
];

type Language = 'vi' | 'en';
const copy = {
  vi: {
    bio, nav: ['Giới thiệu','Hồ sơ của mình','Dự án','Liên hệ'],
    pendingProfile: 'Chưa cập nhật',
    message: 'Nhắn NETO qua Messenger',
    navigation: 'Điều hướng chính', about: 'Về mình', contactButton: 'Liên hệ với mình',
    avatar: 'Avatar 3D của Trần Văn Đức', tagline: 'Một người con Thanh Hóa đang học làm web.',
    gallery: 'Tham khảo thiết kế', viewProject: 'Xem dự án', language: 'Ngôn ngữ',
    emptyTitle: 'Dự án đầu tiên đang ở phía trước.',
    emptyText: 'Khi bắt đầu một dự án, mình sẽ ghi lại ở đây theo ngày thực hiện, mới nhất ở đầu.'
  },
  en: {
    bio: "I'm Trần Văn Đức from Thanh Hóa, Vietnam. I was born on 20 October 2006. I'm learning web development and keeping a record of each project here, starting from day one.",
    nav: ['About','My profile','Projects','Contact'],
    pendingProfile: 'Coming soon',
    message: 'Message NETO on Messenger',
    navigation: 'Main navigation', about: 'About me', contactButton: 'Contact me',
    avatar: '3D avatar of Trần Văn Đức', tagline: 'Learning to build websites, one project at a time. From Thanh Hóa, Vietnam.',
    gallery: 'Design inspiration', viewProject: 'View project', language: 'Language',
    emptyTitle: 'My first project is still ahead.',
    emptyText: "When I start a project, I'll add it here with its start date. The newest project will appear first."
  }
};
const CopyContext = React.createContext(copy.vi);
const sections = ['about', 'profile', 'projects'];

const ChatContext = React.createContext({ open: false, show: (_button: HTMLButtonElement) => {} });

function ChatButton({ compact = false }: { compact?: boolean }) {
  const t = useContext(CopyContext);
  const chat = useContext(ChatContext);
  return <button type="button" className={compact ? 'beam-link' : 'contact-pill'}
    title={t.contactButton} aria-expanded={chat.open}
    aria-controls="neto-chat" onClick={e => chat.show(e.currentTarget)}>
    Contact
  </button>;
}
function Hero({ language, onLanguage }: { language: Language; onLanguage: (value: Language) => void }) {
  const t = useContext(CopyContext);
  const image = useRef<HTMLImageElement>(null);
  const reduce = useReducedMotion();
  return <section className="hero" onPointerLeave={() => image.current?.style.removeProperty('transform')} onPointerMove={e => {
    if (reduce || e.pointerType !== 'mouse' || !image.current) return;
    const box = image.current.parentElement!.getBoundingClientRect();
    const dx = e.clientX - box.left - box.width / 2;
    const dy = e.clientY - box.top - box.height / 2;
    const near = Math.abs(dx) < box.width / 2 + 150 && Math.abs(dy) < box.height / 2 + 150;
    image.current.style.transform = near ? `translate(${dx / 12}px,${dy / 12}px)` : '';
  }}>
    <motion.nav initial={{opacity:0,y:-20}} animate={{opacity:1,y:0}} aria-label={t.navigation}>
      {sections.map((id,i) => <a className="beam-link" key={id} href={'#'+id}>{t.nav[i]}</a>)}
      <ChatButton compact/>
      <div className="languages" role="group" aria-label={t.language}>
        {(['vi','en'] as const).map(code => <button type="button" key={code} lang={code}
          aria-label={code === 'vi' ? 'Tiếng Việt' : 'English'} aria-pressed={language === code}
          onClick={() => onLanguage(code)}>{code.toUpperCase()}</button>)}
      </div>
    </motion.nav>
    <motion.h1 lang="en" className="metal" initial={{opacity:0,y:40}} animate={{opacity:1,y:0}} transition={{delay:.15}}>Hi, I'M NETO</motion.h1>
    <motion.div className="photo" initial={{opacity:0,y:30}} animate={{opacity:1,y:0}} transition={{delay:.6}}><img ref={image} src={portrait} alt={t.avatar}/></motion.div>
    <div className="hero-foot"><motion.p initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.35}}>{t.tagline}</motion.p></div>
  </section>;
}

function Marquee() {
  const t = useContext(CopyContext);
  const ref = useRef<HTMLElement>(null);
  const {scrollYProgress} = useScroll({target:ref,offset:['start end','end start']});
  const right = useTransform(scrollYProgress,[0,1],['-34%','-25%']);
  const left = useTransform(scrollYProgress,[0,1],['-25%','-34%']);
  const reduce = useReducedMotion();
  return <aside className="marquee" ref={ref} aria-label={t.gallery}>
    {[gallery.previews.slice(0,11),gallery.previews.slice(11)].map((row,i)=><motion.div className="strip" key={i} style={{x:i ? left:right}}>
      {[...row,...row,...row].map((url,j)=><img key={j} src={reduce ? undefined : url} alt="" loading="lazy" onError={e=>{e.currentTarget.style.visibility='hidden'}}/>)}
    </motion.div>)}
  </aside>;
}

function Letter({letter,index,length,progress}:{letter:string,index:number,length:number,progress:MotionValue<number>}) {
  const opacity = useTransform(progress,[index/length,(index+1)/length],[.25,1]);
  return <motion.span style={{opacity}}>{letter}</motion.span>;
}

function About() {
  const { bio, about } = useContext(CopyContext);
  const ref = useRef<HTMLParagraphElement>(null);
  const {scrollYProgress} = useScroll({target:ref,offset:['start 0.8','end 0.2']});
  const reduce = useReducedMotion();
  return <section id="about" className="about">
    {gallery.corners.map((url,i)=><motion.img key={url} className={'corner c'+i} loading="lazy" alt="" src={url} initial={{opacity:0,x:i<2?-80:80}} whileInView={{opacity:1,x:0}} viewport={{once:true}} onError={e=>{e.currentTarget.hidden=true}}/>)}
    <h2 className="metal">{about}</h2>
    <p ref={ref}><span className="sr-only">{bio}</span><span aria-hidden>{reduce ? bio : Array.from(bio,(letter,i)=><Letter key={i} letter={letter} length={bio.length} index={i} progress={scrollYProgress}/>)}</span></p>
    <ChatButton/>
  </section>;
}

function ProjectCard({item,index,total,progress}:{item:Project,index:number,total:number,progress:MotionValue<number>}) {
  const t = useContext(CopyContext);
  const scale=useTransform(progress,[index/total,1],[1,Math.max(.82,1-(total-1-index)*.03)]);
  const reduce=useReducedMotion();
  return <motion.article className="project-card" style={{top:`calc(3rem + ${Math.min(index,6)*12}px)`,scale:reduce?1:scale}}>
    <time dateTime={item.date}>{item.date.split('-').reverse().join('/')}</time>
    <h3>{item.title}</h3><p>{item.description}</p>
    {item.url && <a href={item.url}>{t.viewProject} <ExternalLink size={16}/></a>}
    {!!item.images?.length && <div className="project-images">{item.images.map(src=><img src={src} key={src} loading="lazy" alt=""/>)}</div>}
  </motion.article>;
}

function Projects() {
  const t = useContext(CopyContext);
  const ref=useRef<HTMLDivElement>(null);
  const {scrollYProgress}=useScroll({target:ref,offset:['start start','end end']});
  const sorted=newestFirst(projects);
  return <section id="projects" className="projects"><h2 className="metal">{t.nav[2]}</h2>
    <div ref={ref}>{sorted.length ? sorted.map((item,i)=><ProjectCard key={item.date+item.title} item={item} index={i} total={sorted.length} progress={scrollYProgress}/>) :
      <div className="empty"><Code2 size={30} aria-hidden/><h3>{t.emptyTitle}</h3><p>{t.emptyText}</p></div>}</div>
  </section>;
}

function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem('portfolio.language') === 'en' ? 'en' : 'vi'; }
    catch { return 'vi'; }
  });
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('portfolio.language', language); } catch { /* Storage is optional. */ }
  }, [language]);
  const t = copy[language];
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement | null>(null);
  function show(button: HTMLButtonElement) {
    opener.current = button;
    setOpen(true);
  }
  function close() {
    setOpen(false);
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }
  return <CopyContext.Provider value={t}><ChatContext.Provider value={{open, show}}><MotionConfig reducedMotion="user"><main><TubesBackground/><Hero language={language} onLanguage={setLanguage}/><Marquee/><About/>
    <section className="profile" id="profile" aria-labelledby="profile-title">
      <h2 id="profile-title">{t.nav[1]}</h2>
      <ul className="social-profiles">
        {socialProfiles.map(({name, url, handle}) => <li key={name}>
          {url ? <a className="beam-link" href={url} target="_blank" rel="noopener noreferrer">{name} <ExternalLink size={16} aria-hidden/></a>
               : <span className="beam-link">{name}</span>}
          {(handle || !url) && <p>{handle || t.pendingProfile}</p>}
        </li>)}
      </ul>
    </section>
    <Projects/><footer id="contact">
      <h2><a className="beam-link" href={messenger} target="_blank" rel="noopener noreferrer" title={t.message}><MessageCircle size={17} aria-hidden/>{t.nav[3]}</a></h2>
      <a className="beam-link" href="tel:+84358614918">0358 614 918</a>
    </footer>
  </main><ChatPanel open={open} onOpen={show} onClose={close} language={language} message={t.message}/></MotionConfig></ChatContext.Provider></CopyContext.Provider>;
}
createRoot(document.getElementById('root')!).render(<App/>);
