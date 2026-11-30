import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';

const links=[['About Us','/about'],['Products','/products'],['Quality','/certifications'],['Contact','/contact']];
export default function Navbar(){
 const [open,setOpen]=useState(false); const location=useLocation();
 return <header className="site-header"><div className="container-max header-inner"><Link to="/" className="brand-lockup" aria-label="Ocean Care home"><img src="/assets/logo/logo.png" alt="Ocean Care"/></Link>
 <nav className={`main-nav ${open?'is-open':''}`} aria-label="Main navigation">{links.map(([label,path])=><Link key={path} to={path} onClick={()=>setOpen(false)} className={location.pathname===path?'active':''}>{label}</Link>)}<Link to="/contact" className="nav-enquiry" onClick={()=>setOpen(false)}>Enquire <ArrowUpRight size={15}/></Link></nav>
 <button className="menu-toggle" type="button" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} onClick={()=>setOpen(!open)}>{open?<X size={23}/>:<Menu size={23}/>}</button>
 </div></header>
}
