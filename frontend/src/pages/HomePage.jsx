import AddTask from '@/components/AddTask'
import DateTimeFilter from '@/components/DateTimeFilter'
import Footer from '@/components/Footer'
import Header from '@/components/Header'
import StatsAndFilters from '@/components/StatsAndFilters'
import TaskList from '@/components/TaskList'
import TaskListPagination from '@/components/TaskListPagination'
import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import api from '@/lib/axios'
import { visibleTaskLimit } from '@/lib/data'

const HomePage = () => {
    const [taskBuffer, setTaskBuffer] = useState([]);
    const [activeTaskCount, setActiveTaskCount] = useState(0);
    const [completeTaskCount, setCompleteTaskCount] = useState(0)
    const [filter, setFilter] = useState('all')
    const [dateQuery, setDateQuery] = useState('today')
    const [page, setPage] = useState(1)

    useEffect(() => {
        fetchTasks();
    }, [dateQuery])

    useEffect(() => {
        setPage(1);
    }, [filter, dateQuery])

    // Logic
    const fetchTasks = async () => {
        try {
            const res = await api.get(`/tasks?filter=${dateQuery}`)
            setTaskBuffer(res.data); // <--- Sửa ở đây! res.data đã là mảng các task rồi
            console.log("Dữ liệu fetch từ API:", res.data); // Thêm log này để xác nhận
            // Hiện tại backend của bạn chỉ trả về mảng task,
            // nên activeTaskCount và completeTaskCount sẽ luôn là 0 hoặc undefined
            // Để có activeCount/completeCount, backend cần trả về object dạng:
            // { tasks: [...], activeCount: N, completeCount: M }
            // Nếu không, bạn cần tính toán chúng ở frontend.
            // Tạm thời, để không lỗi, bạn có thể comment hoặc sửa lại các dòng này.
            // Ví dụ, tính toán activeCount và completeCount từ res.data
            setActiveTaskCount(res.data.filter(task => task.status === 'active').length);
            setCompleteTaskCount(res.data.filter(task => task.status === 'complete').length);

        } catch (error) {
            console.error("Lỗi xảy ra khi truy xuất tasks:", error);
            toast.error("Lỗi xảy ra khi truy xuất tasks.")
        }
    }

    const handleTaskChanged = () => {
        fetchTasks();
    }

    const handleNext = () => {
        if (page < totalPages) {
            setPage((prev) => prev + 1)
        }
    }
    const handlePrev = () => {
        if (page > 1) {
            setPage((prev) => prev - 1)
        }
    }
    const handlePageChange = (newPage) => {
        setPage(newPage)
    }


    //biến
    const filteredTasks = taskBuffer.filter((task) => {
        switch (filter) {
            case 'active':
                return task.status === 'active';
            case 'completed':
                return task.status === 'complete'
            default:
                return true;
        }
    })

    const visibleTasks = filteredTasks.slice(
        (page - 1) * visibleTaskLimit,
        page * visibleTaskLimit
    )

    if (visibleTasks.length === 0) {
        handlePrev()
    }

    const totalPages = Math.ceil(filteredTasks.length / visibleTaskLimit)

    return (

        <div className="min-h-screen w-full relative bg-white">
            {/* Purple Glow Top */}
            <div
                className="absolute inset-0 z-0"
                style={{
                    background: "#ffffff",
                    backgroundImage: `
        radial-gradient(
          circle at top center,
          rgba(173, 109, 244, 0.5),
          transparent 70%
        )
      `,
                    filter: "blur(80px)",
                    backgroundRepeat: "no-repeat",
                }}
            />
            {/* Your Content/Components */}
            <div className='container pt-8 mx-auto relative z-10'>
                <div className='w-full max-w-2xl p-6 mx-auto space-y-6'>

                    {/*đầu trang*/}
                    <Header />

                    {/*Tạo nhiệm vụ*/}
                    <AddTask handleNewTaskAdded={handleTaskChanged} />

                    {/*Thống kê và bộ lọc*/}
                    <StatsAndFilters
                        filter={filter}
                        setFilter={setFilter}
                        activeTasksCount={activeTaskCount}
                        completedTasksCount={completeTaskCount}
                    />

                    {/*Danh sách nhiệm vụ*/}
                    <TaskList
                        filteredTasks={visibleTasks}   // ✅ chỉ truyền 4 task của trang hiện tại
                        filter={filter}
                        handleTaskChanged={handleTaskChanged}
                    />



                    {/*Phân trang và lọc theo ngày*/}
                    <div className='flex flex-col items-center justify-between gap-6 sm:flex-row'>
                        <TaskListPagination
                            handleNext={handleNext}
                            handlePrev={handlePrev}
                            handlePageChange={handlePageChange}
                            page={page}
                            totalPages={totalPages}


                        />
                        <DateTimeFilter dateQuery={dateQuery} setDateQuery={setDateQuery} />
                    </div>

                    {/*Chân trang*/}
                    <Footer
                        activeTasksCount={activeTaskCount}
                        completedTasksCount={completeTaskCount}
                    />



                </div>
            </div>
        </div>


    )
}

export default HomePage