import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ThunderboltOutlined, ClockCircleOutlined } from '@ant-design/icons'

const SecKillSection: React.FC = () => {
  const navigate = useNavigate()

  return (
    <div 
      className="mb-6 bg-gradient-to-r from-red-500 to-pink-500 rounded-[12px] p-6 cursor-pointer hover:shadow-lg transition-shadow"
      onClick={() => navigate('/sec-kill')}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-white/20 rounded-full p-3">
            <ThunderboltOutlined className="text-[32px] text-yellow-300" />
          </div>
          <div>
            <h3 className="text-[24px] font-bold text-white mb-1">限时秒杀</h3>
            <p className="text-[14px] text-white/80 flex items-center">
              <ClockCircleOutlined className="mr-1" />
              每日精选好物，限时低价抢购
            </p>
          </div>
        </div>
        <button 
          className="bg-white text-red-500 px-8 py-3 rounded-full font-medium hover:bg-yellow-100 transition-colors text-[16px]"
          onClick={(e) => {
            e.stopPropagation()
            navigate('/sec-kill')
          }}
        >
          进入秒杀专区 &gt;
        </button>
      </div>
    </div>
  )
}

export default SecKillSection
