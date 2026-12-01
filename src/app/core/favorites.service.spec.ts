import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FAVORITES_STORAGE_KEY, FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  beforeEach(() => localStorage.clear());

  function create(platform = 'browser'): FavoritesService {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
    const service = TestBed.inject(FavoritesService);
    TestBed.tick(); // roda o afterNextRender que lê o storage
    return service;
  }

  it('começa vazio e alterna um favorito', () => {
    const service = create();
    expect(service.count()).toBe(0);

    service.toggle('abrolhos');
    expect(service.has('abrolhos')).toBe(true);
    expect(service.count()).toBe(1);

    service.toggle('abrolhos');
    expect(service.has('abrolhos')).toBe(false);
  });

  it('grava no localStorage', () => {
    const service = create();
    service.toggle('noronha');
    TestBed.tick(); // effect de escrita
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY)!)).toEqual(['noronha']);
  });

  it('lê o que já estava salvo, só depois do primeiro render', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['ilhabela', 42]));
    TestBed.configureTestingModule({});
    const service = TestBed.inject(FavoritesService);
    expect(service.count()).toBe(0); // igual ao HTML pré-renderizado

    TestBed.tick();
    expect(service.has('ilhabela')).toBe(true);
    expect(service.count()).toBe(1); // ignora valores que não são texto
  });

  it('não quebra com JSON inválido no storage', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, '{oops');
    expect(create().count()).toBe(0);
  });

  it('não acessa o storage no servidor', () => {
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['abrolhos']));
    const service = create('server');
    expect(service.count()).toBe(0);
  });

  it('acompanha mudanças feitas em outra aba', () => {
    const service = create();
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(['laje-de-santos']));
    window.dispatchEvent(new StorageEvent('storage', { key: FAVORITES_STORAGE_KEY }));
    expect(service.has('laje-de-santos')).toBe(true);
  });
});
