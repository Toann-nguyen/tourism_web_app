const Logo = () => {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <img src='/images/pages/infinilab.png' alt='Infinilab Logo' style={{ height: '32px', width: 'auto' }} />
      <span
        style={{
          fontSize: '20px',
          fontWeight: 700,
          background: 'linear-gradient(to right, #0099F2, #8E5DFF)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
          fontFamily: 'inherit',
          padding: '0 8px'
        }}
      >
        INFINILAB
      </span>
    </div>
  )
}

export default Logo
