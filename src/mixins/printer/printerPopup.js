/**
*@author: Jarvan
*@date: 2023-08-30 11:31:20
*@description: 打印方案弹窗
*@param: 
*/
export const printerPopup = {
    data() {
        return {
            testLoading: false
        }
    },
    methods: {
        queryTestPrintResult() {
            let count = 0
            let interval = null
            interval =  setInterval(() => {
                count ++
                if(count > 3) {
                    this.testLoading = false
                    this.errorPrintModal()
                    interval && clearInterval(interval)
                }else {
                    //查询
                    this.$store.dispatch('printer/testPrintResult').then((res) => {
                        if(!res) {
                            return
                        }
                        //打印成功
                        this.testLoading = false
                        this.$message.success()
                        interval && clearInterval(interval)
                    })
                }
            }, 2500)
        },
        orderTestPrintFun() {
            if(this.testLoading) {
                return
            }
            this.testLoading = true
            this.$store.dispatch('printer/orderTestPrintReceipt').then(() => {
                this.queryTestPrintResult()
            }).catch(() => {
                this.errorPrintModal()
            })
        },
        errorPrintModal() {
            this.testLoading = false
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: '请检查',
                content: `<div>1、该打印方案是否已经在FRONT Business端已关联打印机。</div><div class="mt-16">2、已关联的打印机是否网络连接正常，且保持该连接通畅。</div><div class="mt-16">3、FRONT Business端是否已启动且设备屏幕不能息屏。</div>`,
                confirmCallback: ({hideModal}) => {
                    hideModal()
                }
            })
        }
    }
}
