import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { SeoService } from './seo.service';

describe('SeoService', () => {
  let seo: SeoService;
  let doc: Document;

  beforeEach(() => {
    seo = TestBed.inject(SeoService);
    doc = TestBed.inject(DOCUMENT);
  });

  it('define título, descrição, Open Graph e canonical', () => {
    seo.set({ title: 'Blog', description: 'Posts', path: '/blog' });

    const meta = TestBed.inject(Meta);
    expect(TestBed.inject(Title).getTitle()).toBe('Blog · The Dive');
    expect(meta.getTag('name="description"')?.content).toBe('Posts');
    expect(meta.getTag('property="og:url"')?.content).toBe('https://divers-angular.vercel.app/blog');
    expect(meta.getTag('property="og:image"')?.content).toBe('https://divers-angular.vercel.app/assets/images/og-image.jpg');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://divers-angular.vercel.app/blog');
  });

  it('na home o nome do site vem primeiro e a URL não tem barra extra', () => {
    seo.set({ title: 'Guia', description: 'x', path: '/' });
    expect(TestBed.inject(Title).getTitle()).toBe('The Dive · Guia');
    expect(doc.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe('https://divers-angular.vercel.app/');
  });

  it('troca o JSON-LD ao mudar de página, sem duplicar', () => {
    seo.set({ title: 'A', description: 'a', path: '/a', jsonLd: { '@type': 'BlogPosting', headline: 'A' } });
    seo.set({ title: 'B', description: 'b', path: '/b', jsonLd: { '@type': 'BlogPosting', headline: 'B' } });

    const scripts = doc.querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    expect(JSON.parse(scripts[0].textContent!)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'B',
    });

    seo.set({ title: 'C', description: 'c', path: '/c' });
    expect(doc.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
  });
});
