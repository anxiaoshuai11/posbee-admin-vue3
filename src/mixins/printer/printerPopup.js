/**
*@author: Jarvan
*@date: 2023-08-30 11:31:20
*@description: 打印方案弹窗
*@param:
*/
import {order_test_print_receipt} from '@/api/modules/printer'
import {mapState} from 'vuex'

export const printerPopup = {
    data() {
        return {
            testLoading: false
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail'])
    },
    methods: {
        //打印测试单
        orderTestPrintFun() {
            if(this.testLoading) {
                return
            }
            this.$refs['BaseSetting'].validate((res) => {
                this.testLoading = true
                //判断是否关联了打印机
                if(!this.schemeDetail.printerIp) {
                    this.errorPrintModal()
                    return
                }
                if(!this.submitParams?.ticketConfig) {
                    this.$message.error('获取小票配置失败')
                    return
                }
                let params = {
                    merchantId: this.merchantDetail.merchantId,
                    orderId: 0,
                    schemeId: this.schemeDetail.id,
                    ticketConfig: JSON.stringify({
                        ...res,
                        ticketConfig: this.submitParams.ticketConfig
                    })
                }
                order_test_print_receipt(params).then((res) => {
                    if(res) {
                        this.queryTestPrintResult()
                    }else {
                        this.errorPrintModal()
                    }
                }).catch((err) => {
                    this.errorPrintModal()
                })
            })
        },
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

        errorPrintModal() {
            this.testLoading = false
            this.$bus.$emit('confirmModal', {
                visible: true,
                title: '请检查',
                content: `<div>1、该打印方案是否已经在FRONT Business端已关联打印机。</div><div class="mt-16">2、已关联的打印机是否网络连接正常，且保持该连接通畅。</div><div class="mt-16">3、Fronttab端是否已启动且设备屏幕不能息屏。</div>`,
                confirmCallback: ({hideModal}) => {
                    hideModal()
                }
            })
        }
    }
}
