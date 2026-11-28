import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {StairsScene} from './scene/Stairs';
import {worldAt} from './scene/world';
import {camOverview} from './scene/layout';
import {loadFonts} from './fonts';
import {C, FONT} from './tokens';

loadFonts();

/**
 * Titelbild: höchstens drei Elemente – خَلِيل oben auf der leuchtenden Treppe (Motiv + Arabisch),
 * deutsche Kernaussage, Logo als fester Absender. Kein Muster hinter der Schrift.
 */
export const Titelbild: React.FC<{format: '9x16' | '16x9'}> = ({format}) => {
  const tall = format === '9x16';
  const w = tall ? 1080 : 1280;
  const h = tall ? 1920 : 720;
  const base = worldAt(0); // fertige Treppe, alle Laternen an
  const ov = camOverview();
  const cam = tall
    ? {...ov, pos: ov.pos.clone().add(new THREE.Vector3(0, 1.2, 0)), target: ov.target.clone().add(new THREE.Vector3(0, 0.9, 0))}
    : {pos: new THREE.Vector3(-4.2, 5.6, 15.5), target: new THREE.Vector3(-4.2, 4.6, -6), fov: 34};
  const world = {...base, cam, zoom: 1, cone: 0.9};
  return (
    <AbsoluteFill style={{background: '#1f1816'}}>
      <AbsoluteFill style={{background: `linear-gradient(to bottom, #5a3d2e 0%, ${C.daemmerung} 45%, #211a18 100%)`}} />
      <ThreeCanvas width={w} height={h} shadows gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}} camera={{fov: 34}}>
        <StairsScene world={world} />
      </ThreeCanvas>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 45%, transparent 50%, rgba(18,12,10,0.6) 100%)'}} />
      {tall ? (
        <>
          {/* Arabisch oben auf der Treppe, im Licht */}
          <div style={{position: 'absolute', top: 250, left: 0, width: w, textAlign: 'center', direction: 'rtl', fontFamily: FONT.mushaf, fontSize: 230, lineHeight: 1.5, color: C.goldHell, textShadow: '0 0 40px rgba(233,213,166,0.45), 0 4px 30px rgba(20,13,11,0.8)'}}>
            خَلِيل
          </div>
          {/* deutsche Kernaussage auf ruhiger, abgedunkelter Fläche */}
          <div style={{position: 'absolute', top: 1180, left: 0, width: w, height: 420, background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(22,15,13,0.85), rgba(22,15,13,0))'}} />
          <div style={{position: 'absolute', top: 1230, left: 0, width: w, textAlign: 'center', fontFamily: FONT.serif, color: C.elfenbein, fontVariantNumeric: 'lining-nums'}}>
            <div style={{fontSize: 96, fontWeight: 600, lineHeight: 1.1}}>Sieben Stufen der</div>
            <div style={{fontSize: 168, fontWeight: 600, lineHeight: 1.05, color: C.goldHell}}>Freundschaft</div>
          </div>
          <Img src={staticFile('logos/malakah-kreislogo-gold.png')} style={{position: 'absolute', left: w / 2 - 65, top: 1540, height: 130}} />
        </>
      ) : (
        <>
          <div style={{position: 'absolute', left: 60, top: 200, width: 620, background: 'radial-gradient(ellipse 60% 55% at 40% 50%, rgba(22,15,13,0.85), rgba(22,15,13,0))', height: 380}} />
          <div style={{position: 'absolute', left: 80, top: 150, width: 640, fontFamily: FONT.serif, color: C.elfenbein, fontVariantNumeric: 'lining-nums'}}>
            <div style={{direction: 'rtl', textAlign: 'left', fontFamily: FONT.mushaf, fontSize: 160, lineHeight: 1.5, color: C.goldHell}}>خَلِيل</div>
            <div style={{fontSize: 64, fontWeight: 600, lineHeight: 1.1}}>Sieben Stufen der</div>
            <div style={{fontSize: 108, fontWeight: 600, lineHeight: 1.05, color: C.goldHell}}>Freundschaft</div>
          </div>
          <Img src={staticFile('logos/malakah-kreislogo-gold.png')} style={{position: 'absolute', right: 40, bottom: 34, height: 96}} />
        </>
      )}
    </AbsoluteFill>
  );
};
