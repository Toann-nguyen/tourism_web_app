import { useCallback, useEffect, useRef } from 'react';

import { Box, FormHelperText } from '@mui/material';
import type { EditorOptions } from '@tiptap/core';
import { RichTextEditor, insertImages, type RichTextEditorRef } from 'mui-tiptap';

import { useTranslations } from 'next-intl';

import { useUpload } from '@/hooks/upload';
import { useAppActions } from '@/utils/use-app-actions';

import { useSettings } from '@/@core/hooks/useSettings';
import EditorMenuControls from './EditorMenuControls';
import useExtensions from './useExtensions';

function fileListToImageFiles(fileList: FileList): File[] {
  return Array.from(fileList).filter(file => {
    const mimeType = (file.type || '').toLowerCase();


    return mimeType.startsWith('image/');
  });
}

interface RichTextEditorProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: boolean;
  helperText?: string;
  minHeight?: number | string;
  maxHeight?: number | string;
  placeholder?: string;
  disabled?: boolean;
  variant?: 'outlined' | 'standard';
  showControls?: boolean;
  actionButtons?: React.ReactNode;
}

export default function Editor({
  value = '',
  onChange,
  label,
  error = false,
  helperText,
  placeholder = 'Add your own content here...',
  disabled = false,
  variant = 'outlined',
  showControls = true,
  minHeight,
  maxHeight,
  actionButtons,
}: RichTextEditorProps) {
  const t = useTranslations('common');
  const { settings } = useSettings();

  const extensions = useExtensions({
    placeholder,
  });

  const rteRef = useRef<RichTextEditorRef>(null);
  const { mutateAsync: uploadFile } = useUpload();
  const { showNotification } = useAppActions();

  // Update editor content when value prop changes
  useEffect(() => {
    if (rteRef.current?.editor && value !== rteRef.current.editor.getHTML()) {
      rteRef.current.editor.commands.setContent(value);
    }
  }, [value]);

  // Handle content changes
  const handleContentChange = useCallback(
    (newContent: string) => {
      onChange?.(newContent);
    },
    [onChange],
  );

  const handleNewImageFiles = useCallback(
    async (files: File[], insertPosition?: number): Promise<{ src: string; alt: string }[]> => {
      if (!rteRef.current?.editor) {
        return [];
      }

      // Check file size (2MB = 2 * 1024 * 1024 bytes)
      const maxSize = 2 * 1024 * 1024;
      const oversizedFiles = files.filter(file => file.size > maxSize);

      if (oversizedFiles.length > 0) {
        showNotification({
          message: t('file_vuot_qua_gioi_han', { names: '' }),
          title: t('file_qua_lon'),
          severity: 'error',
        });

        return [];
      }

      try {
        // Upload files to server and get URLs
        const uploadPromises = files.map(async file => {
          const uploadedUrl = await uploadFile(file);

          return {
            src: uploadedUrl,
            alt: file.name,
          };
        });

        const attributesForImageFiles = await Promise.all(uploadPromises);

        insertImages({
          images: attributesForImageFiles,
          editor: rteRef.current.editor,
          position: insertPosition,
        });

        return attributesForImageFiles;
      } catch (error) {
        console.error('Error uploading images:', error);
        showNotification({
          message: t('loi_khi_upload_anh'),
          title: t('loi_upload'),
          severity: 'error',
        });

        return [];
      }
    },
    [uploadFile, showNotification, t],
  );

  // Allow for dropping images into the editor
  const handleDrop: NonNullable<EditorOptions['editorProps']['handleDrop']> = useCallback(
    (view, event) => {
      if (!(event instanceof DragEvent) || !event.dataTransfer) {
        return false;
      }

      const imageFiles = fileListToImageFiles(event.dataTransfer.files);

      if (imageFiles.length > 0) {
        const insertPosition = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos;

        handleNewImageFiles(imageFiles, insertPosition);
        event.preventDefault();

        return true;
      }

      return false;
    },
    [handleNewImageFiles],
  );

  // Allow for pasting images
  const handlePaste: NonNullable<EditorOptions['editorProps']['handlePaste']> = useCallback(
    (_view, event) => {
      if (!event.clipboardData) {
        return false;
      }

      const pastedImageFiles = fileListToImageFiles(event.clipboardData.files);

      if (pastedImageFiles.length > 0) {
        handleNewImageFiles(pastedImageFiles);

        return true;
      }

      return false;
    },
    [handleNewImageFiles],
  );

  return (
    <Box>
      <Box display="flex" justifyContent="space-between">
        <Box>{label}</Box>
        <Box>{actionButtons}</Box>
      </Box>
      <Box
        className="mt-2"
        sx={{
          '& .ProseMirror': {
            border: error ? '1px solid #FF4C51' : 'none',
            minHeight: minHeight ?? 250,
            ...(maxHeight
              ? {
                maxHeight: maxHeight,
                overflowY: 'auto',
              }
              : {}),

            '&::-webkit-scrollbar': {
              width: '8px',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#aaa',
              borderRadius: '4px',
            },
            '&::-webkit-scrollbar-track': {
              backgroundColor: 'transparent',
            },
            '&::-webkit-scrollbar-button': {
              display: 'none',
            },
          },
          '& .MuiPopover-root, & .MuiPopper-root': {
            zIndex: 2000,
          },
        }}
      >
        <RichTextEditor
          ref={rteRef}
          extensions={extensions}
          immediatelyRender={false}
          content={value}
          onUpdate={({ editor }) => {
            handleContentChange(editor.getHTML());
          }}
          editorProps={{
            handleDrop: handleDrop,
            handlePaste: handlePaste,
          }}
          renderControls={
            showControls
              ? () => <EditorMenuControls onUploadFiles={handleNewImageFiles} />
              : undefined
          }
          RichTextFieldProps={{
            variant,
            disabled,
            MenuBarProps: {
              className: settings.mode === 'dark' ? 'custom-toolbar' : undefined,
            },
            RichTextContentProps: {
              className: settings.mode === 'dark' ? 'custom-input-content' : undefined,
            },
          }}
        />
      </Box>
      {helperText && (
        <FormHelperText error={error} sx={{ mt: 0.5 }}>
          {helperText}
        </FormHelperText>
      )}
    </Box>
  );
}
