<template>
    <b-table-simple
        class="w-100 mb-0 border-e6e6e6 mt-16"
        responsive="lg"
        show-empty
        primary-key="id"
        :empty-text="$t('tableNoData')"
    >
        <b-thead>
            <b-tr>
                <b-th>天</b-th>
                <b-th>时间</b-th>
                <b-th v-if="showPrice">价格</b-th>
                <b-th>操作</b-th>
            </b-tr>
        </b-thead>
        <b-tbody>
            <b-tr v-for="(item, index) in table" :key="index">
                <b-th rowspan="999" v-if="item.dateOfWeek === 'day' && index === 0">每天</b-th>
                <b-th :rowspan="item.rowspan || 1" v-if="showWeekFun(item)">{{item.title}}</b-th>
                <b-td>{{item.startTime | formatAMPM('hh:mm AM/PM')}} - {{item.endTime | formatAMPM('hh:mm AM/PM')}}</b-td>
                <b-td v-if="showPrice">{{item.price ? `$ ${Number(item.price) / 100 || ''}` : ''}}</b-td>
                <b-th rowspan="999" v-if="index === 0">
                    <b-button variant="flat-primary" class="p-0 ws-noWrp" @click="$emit('edit')">编辑</b-button>
                    <b-button variant="flat-primary" class="p-0 ws-noWrp ml-40" @click="$emit('delete')">
                        {{$t('delete')}}
                    </b-button>
                </b-th>
            </b-tr>
        </b-tbody>
    </b-table-simple>
</template>

<script>
    import {formatAMPM} from '@/utils/time'

    export default {
        props: {
            tableData: {
                type: Array,
                default: () => []
            },
            //是否显示价格
            showPrice: {
                type: Boolean,
                default: true
            }
        },
        filters: {
            formatAMPM
        },
        data() {
            return {
                table: []
            }
        },
        watch: {
            tableData: {
                handler(newVal, oldVal) {
                    if (JSON.stringify(newVal) === JSON.stringify(oldVal)) {
                        return
                    }
                    let same = ''
                    let list = newVal.map((item, index) => {
                        if (item.dateOfWeek === same) {
                            return item
                        }
                        same = item.dateOfWeek
                        item.startRowIndex = index
                        item.rowspan = newVal.filter(obj => obj.dateOfWeek === same).length
                        return item
                    })
                    /*按周设置，“天”中展示的逻辑：有开启的天且有配置数据的，展示时间、价格没开启，则保存后则不展示在列表中*/
                    this.table = list.filter(item => {
                        return item.status === 1
                    })
                },
                immediate: true
            }
        },
        methods: {
            showWeekFun(item) {
                return item.hasOwnProperty('startRowIndex') && item.dateOfWeek !== 'day'
            }
        }
    }

</script>

<style>

</style>
