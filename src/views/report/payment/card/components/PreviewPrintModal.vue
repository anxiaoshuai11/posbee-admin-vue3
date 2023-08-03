<template>
    <Modal v-model="printInfo.visible" :title="$t('previewPrint')" size="lg">
        <div style="-webkit-print-color-adjust: exact;" id="printMe">
            <div style="width: 700px; margin: 0 auto">
                <div
                    style="display: flex;align-items: center;justify-content: center;font-size: 18px;font-style: normal;font-weight: 700;line-height: normal"
                >
                    {{merchantDetail.merchantName}}
                </div>
                <div
                    style="display: flex;align-items: center;justify-content: center;font-size: 14px;font-style: normal;font-weight: 400;line-height: normal;padding-top: 12px"
                >
                    {{formatAMPM(startTime, 'yyyy-MM-dd hh:mm AM/PM')}} - {{ formatAMPM(endTime, 'yyyy-MM-dd hh:mm AM/PM') }} {{this.$t('cardReport')}}
                </div>
                <div
                    style="display: flex;flex-direction: row;padding: 40px 0 16px 0"
                >
                    <div>
                        <span>{{ this.$t('total') }}</span>
                        <span style="color: #695AFF;padding-left: 8px">${{ this.data.totalAmount }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('sumOrderQuantity') }}</span>
                        <span style="color: #695AFF;padding-left: 8px">{{ this.data.totalNum }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('refundTotal') }}</span>
                        <span style="color: #695AFF;padding-left: 8px">${{ this.data.refundAmount }}</span>
                    </div>
                    <div style="padding-left: 20px">
                        <span>{{ this.$t('refundOrderQuantity') }}</span>
                        <span style="color: #695AFF;padding-left: 8px">{{ this.data.refundNum }}</span>
                    </div>
                </div>
                <table style="border: 1px solid #ebe9f1;width: 700px;border-collapse: collapse;">
                    <thead>
                    <tr>
                        <th
                            style="text-align: left;width:220px;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 0.857rem;letter-spacing: 0.5px;color: #999999"
                        >
                            {{this.$t('cardType')}}
                        </th>
                        <th style="text-align: center;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 0.857rem;letter-spacing: 0.5px;color: #999999"
                        >
                            {{this.$t('amount')}}
                        </th>
                        <th style="text-align: right;background-color: #f3f2f7;border: 0;outline: none;padding: 0.72rem 2rem;vertical-align: top;
                                    text-transform: uppercase;font-size: 0.857rem;letter-spacing: 0.5px;color: #999999"
                        >
                            {{this.$t('price')}}
                        </th>
                    </tr>
                    </thead>
                    <tbody
                        v-for="(item, index) in chartData"
                        :key="index"
                    >
                        <tr style="background-color: #fafafc;font-weight: 700;">
                            <td style="text-align: left;padding: 0.72rem 2rem;vertical-align: middle;">
                                {{item.cardType}}
                            </td>
                            <td style="text-align: center;padding: 0.72rem 2rem;vertical-align: middle;">
                                {{item.orderNum}}
                            </td>
                            <td style="text-align: right;padding: 0.72rem 2rem;vertical-align: middle;">
                                ${{item.totalAmount}}
                            </td>
                        </tr>
                        <tr>
                            <td style="text-align: left;padding: 0.72rem 2rem;vertical-align: middle;">
                                <div style="padding-left: 20px">{{refundedText}}</div>
                            </td>
                            <td style="text-align: center;padding: 0.72rem 2rem;vertical-align: middle;">
                                {{item.refundNum}}
                                <div v-if="item.processNum>0" style="color: red">{{processing}}{{item.processNum}}</div>
                            </td>
                            <td style="text-align: right;padding: 0.72rem 2rem;vertical-align: middle;">
                                ${{item.refundAmount}}
                                <div v-if="item.processAmount>0" style="color: red">({{processing}}${{item.processAmount}})</div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="footer" slot="footer">
            <el-button v-print="print" type="primary">{{ $t('printBtn') }}</el-button>
        </div>
    </Modal>
</template>

<script>
import { mapState } from 'vuex'
import { formatAMPM } from '@/utils/time'

export default {
    props: {
        data: Object,
        chartData: Array,
        startTime: String,
        endTime: String,
    },
    data() {
        return {
            refundedText: this.$t('refunded'),
            processing: this.$t('refundProcessing'),
            print: {
                id: "printMe",
                preview: false,
                previewTitle: 'print Title', // The title of the preview window. The default is 打印预览
                popTitle: 'good print',
                extraCss: "",
                extraHead: '<meta name="viewport" content="width=device-width, initial-scale=1.0,maximum-scale=1.0, user-scalable=no" >',
                previewBeforeOpenCallback (vue) {
                    console.log('正在加载预览窗口')
                },
                previewOpenCallback (vue) {
                    console.log('已经加载完预览窗口')
                },
                beforeOpenCallback (vue) {
                    vue.printLoading = true
                    console.log('打开之前')
                },
                openCallback (vue) {
                    vue.printLoading = false
                    console.log('执行了打印')
                },
                closeCallback (vue) {
                    console.log('关闭了打印工具')
                }
            },
        }
    },
    computed: {
        ...mapState('user', ['merchantDetail']),
        ...mapState('report', ['printInfo'])
    },
    methods: { formatAMPM },
}

</script>

<style lang="scss" scoped>

</style>
