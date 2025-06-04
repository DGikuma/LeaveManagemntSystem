'use client';

import React from 'react';

const LoaderIconPage = ({ loaderIcon }) => {
  return (
    <>
      {loaderIcon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/75">
          <div className="flex gap-1 animate-pulse">
            <div className="w-2 h-8 bg-red-600 rounded" />
            <div className="w-2 h-8 bg-blue-600 rounded" />
            <div className="w-2 h-8 bg-red-600 rounded" />
            <div className="w-2 h-8 bg-blue-600 rounded" />
          </div>
        </div>
      )}
    </>
  );
};

export default LoaderIconPage;
