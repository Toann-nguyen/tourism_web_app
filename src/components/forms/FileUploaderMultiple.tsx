// React Imports

// MUI Imports
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'

// Third-party Imports
import { useDropzone } from 'react-dropzone'

type DocumentResponseDto = {
  _id: string
  name: string
  size: number
  type: string
  url: string
}

const ACCEPT = {
  'application/pdf': ['.pdf'],
  'application/msword': ['.doc'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
  'application/vnd.ms-powerpoint': ['.ppt'],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
  'application/vnd.ms-excel': ['.xls'],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
  'application/vnd.ms-excel.sheet.macroEnabled.12': ['.xlt'],
  'text/csv': ['.csv'],
  'text/plain': ['.txt']
}

type FileUploaderMultipleProps = {
  files: (File | DocumentResponseDto)[]
  setFiles: React.Dispatch<React.SetStateAction<(File | DocumentResponseDto)[]>>
}

const FileUploaderMultiple = ({ files, setFiles }: FileUploaderMultipleProps) => {
  const { getRootProps, getInputProps } = useDropzone({
    accept: ACCEPT,
    onDrop: (acceptedFiles: File[]) => {
      setFiles(prev => [...prev, ...acceptedFiles])
    }
  })

  const handleRemoveFile = (file: File | DocumentResponseDto) => {
    const filtered = files.filter((i: File | DocumentResponseDto) => i.name !== file.name)

    setFiles(filtered)
  }

  const fileList = (
    <Grid container spacing={3} mt={1}>
      {files.map((file: File | DocumentResponseDto) => {
        // const iconSrc = getMaterialIcon({ type: 'file', name: file.name } as any);

        return (
          <Grid key={file.name} size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 2 }}>
            <div className='border border-gray-200 rounded-xl bg-white min-h-[180px] flex flex-col overflow-hidden'>
              {/* Card Header */}
              <div className='bg-gray-100 h-20 flex items-center justify-center relative min-h-[120px]'>
                {/* <img src={`/images/documents/${iconSrc}`} alt={file.name} className="w-16 h-16 object-contain" /> */}
                <button
                  type='button'
                  onClick={() => handleRemoveFile(file)}
                  className='absolute top-2 right-2 p-1 rounded-full hover:bg-gray-200 transition'
                >
                  <i className='tabler-x text-base' />
                </button>
              </div>
              {/* Card Content */}
              <div className='flex flex-col items-start justify-center flex-1 p-3'>
                <span className='font-bold text-lg text-right truncate max-w-[180px]'>{file.name}</span>
                <span className='text-sm text-gray-500 text-right'>
                  {file.size > 1024 * 1024
                    ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
                    : `${(file.size / 1024).toFixed(1)} KB`}
                </span>
              </div>
            </div>
          </Grid>
        )
      })}
    </Grid>
  )

  const openAssignDocumentDialog = () => {
    // dialogs.open(FormCopyUploadedFiles, {
    //   onSubmit: (docs: DocumentResponseDto[]) => {
    //     setFiles(prev => {
    //       // Create a Set of existing document IDs for efficient lookup
    //       const existingIds = new Set(prev.filter(file => '_id' in file).map(file => file._id));
    //       // Filter out documents that already exist in the array
    //       const newDocs = docs.filter(doc => !existingIds.has(doc._id));
    //       return [...prev, ...newDocs];
    //     });
    //   },
    // });
  }

  return (
    <Box>
      {/* Khu vực kéo thả */}
      <Box
        {...getRootProps()}
        sx={{
          border: '1px dashed #D1D5DB',
          borderRadius: 1,
          p: 4,
          textAlign: 'center',
          mb: 3,
          cursor: 'pointer'
        }}
      >
        <input {...getInputProps()} />
        <Avatar sx={{ width: 48, height: 48, mx: 'auto', mb: 2 }}>
          <i className='tabler-upload' />
        </Avatar>
        <Typography variant='h5' fontWeight={700} mb={1}>
          {/* {t('keo_va_tha_tai_day')} */}
        </Typography>
        <Typography color='text.secondary' fontSize={15} mb={1}>
          {/* {t('hoac')} */}
        </Typography>
        <Box display='flex' justifyContent='center' gap={2} mb={1}>
          <Button
            variant='tonal'
            color='secondary'
            onClick={e => {
              e.stopPropagation()
              openAssignDocumentDialog()
            }}
            size='small'
          >
            {/* {t('sao_chep_tu_du_lieu')} */}
          </Button>
          <Button variant='tonal' color='primary' size='small'>
            {/* {t('tai_len_tu_may_tinh')} */}
          </Button>
        </Box>
        <Typography color='text.secondary' fontSize={13}>
          {/* {t('dinh_dang_ho_tro')} */}
        </Typography>
      </Box>
      {/* Danh sách file đã tải lên */}
      {files.length > 0 && (
        <Box>
          <Typography fontWeight={600} mb={2} fontSize={16}>
            {/* {t('cac_file_da_tai_len')} */}
          </Typography>
          {fileList}
        </Box>
      )}
    </Box>
  )
}

export default FileUploaderMultiple
