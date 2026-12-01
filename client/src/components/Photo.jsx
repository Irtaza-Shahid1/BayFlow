import React, { useState, useEffect } from 'react';
import { CarFront } from 'lucide-react';
import { cx } from './StudioUI.jsx';
import { PHOTO } from '../shared.js';
// Photo
export function Photo({ src, className = '', alt = '', style = {} }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return failed ? <div className={cx('photo-missing', className)} style={style} role="img" aria-label={`${alt}. Photograph unavailable`}>
    <CarFront size={42} strokeWidth={1.2} />
    <small>PHOTO UNAVAILABLE</small>
  </div> : <img className={className} src={src} alt={alt} style={style} loading="lazy" onError={() => setFailed(true)} />;
}
// get Photo
export function getPhoto(vehicle) {
  return PHOTO[vehicle?.photoKey] || PHOTO.sport;
}
