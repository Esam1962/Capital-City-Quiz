import React from 'react';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Minimal placeholder since local development doesn't need full source sharing
const ShareModal: React.FC<ShareModalProps> = ({ isOpen }) => {
  if (!isOpen) return null;
  return null; 
};

export default ShareModal;