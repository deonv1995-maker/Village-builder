const ns='http://www.w3.org/2000/svg';
export function itemIcon(id){const svg=document.createElementNS(ns,'svg');svg.setAttribute('class','item-icon');svg.setAttribute('viewBox','0 0 64 64');svg.setAttribute('aria-hidden','true');const use=document.createElementNS(ns,'use');use.setAttribute('href','assets/ui/icons.svg?v=visual19#'+id);svg.append(use);return svg;}
