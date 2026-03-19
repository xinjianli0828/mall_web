import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Input, Rate, message, Spin, Empty } from 'antd'
import Header from '../components/Header'
import Sidebar from '../components/Sidebar'
import { commentApi } from '../services/api'
import { getImageUrl } from '../utils/image'

const { Search } = Input

interface Comment {
  id: number
  content: string
  level: number
  images: string[]
  createdAt: string
  goodsID: number
  goodsTitle: string
  goodsCover: string
}

const MyComments: React.FC = () => {
  const navigate = useNavigate()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchText, setSearchText] = useState('')

  // 获取用户的评价列表
  const fetchComments = async () => {
    try {
      setLoading(true)
      const result = await commentApi.getUserComments()
      const list = result.list || result.data?.list || []
      setComments(list)
    } catch (error) {
      console.error('获取评价列表失败:', error)
      message.error('获取评价列表失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchComments()
  }, [])

  const filteredComments = comments.filter(
    (comment) => !searchText || (comment.goodsTitle && comment.goodsTitle.includes(searchText))
  )

  return (
    <div className="min-h-screen bg-bg-light">
      <Header />
      <div className="max-w-[1920px] mx-auto px-5 py-6 flex">
        <Sidebar />
        <div className="flex-1 ml-6">
          <div className="mb-6 flex justify-end">
            <Search
              placeholder="搜索我的评价"
              allowClear
              enterButton="搜索"
              style={{ width: 400 }}
              onSearch={(value) => setSearchText(value)}
            />
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Spin size="large" />
            </div>
          ) : filteredComments.length === 0 ? (
            <Empty description="暂无评价" className="py-20" />
          ) : (
            <div className="space-y-4">
              {filteredComments.map((comment) => (
                <div key={comment.id} className="bg-white rounded-[6px] p-4">
                  <div 
                    className="flex items-center space-x-3 mb-3 cursor-pointer"
                    onClick={() => navigate(`/product/${comment.goodsID}`)}
                  >
                    <img
                      src={getImageUrl(comment.goodsCover)}
                      alt=""
                      className="w-[60px] h-[60px] rounded-[4px] object-cover"
                    />
                    <Link
                      to={`/product/${comment.goodsID}`}
                      className="text-[14px] font-bold text-text-primary hover:text-primary"
                    >
                      {comment.goodsTitle}
                    </Link>
                  </div>
                  <p className="text-[14px] text-text-primary mb-3">{comment.content || '用户未填写评价内容'}</p>
                  {comment.images && comment.images.length > 0 && (
                    <div className="flex space-x-2 mb-3">
                      {comment.images.map((img, index) => (
                        <img
                          key={index}
                          src={getImageUrl(img)}
                          alt=""
                          className="w-[80px] h-[80px] rounded-[4px] object-cover"
                        />
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-[12px] text-text-tertiary">
                      {comment.createdAt ? new Date(comment.createdAt).toLocaleString() : ''}
                    </span>
                    <Rate disabled defaultValue={comment.level} />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-right mt-6">
            <span className="text-[12px] text-text-tertiary">用户购买一次，只能评价一次</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MyComments
