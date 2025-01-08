<template>
    <div class="sale-time" v-show="salesTimeType === 2">
        <div class="header">
            <div class="column-date">
                {{ $t('day') }}
            </div>
            <div class="column-time">
                {{ $t('dayTime') }}
            </div>
            <div class="column-action">
                {{ $t('actions') }}
            </div>
        </div>
        <div class="sale-time-content">
            <div class="table-time" v-if="timeTable.length">
                <div v-show="availableType === 1" class="table-time-tr" v-for="(item, index) in timeTable" :key="index">
                    <div class="column-date">{{ $t('everyDay') }}</div>
                    <div class="column-time">{{ formatTime(item.startTime, item.endTime) }}</div>
                </div>
                <div v-show="availableType === 2" class="table-time-tr" v-for="(item, index) in timeTable" :key="index">
                    <div class="column-date">{{ $t(item.dateOfWeek.slice(0, 3).toLowerCase()) }}</div>
                    <div class="column-time">{{ formatTime(item.startTime, item.endTime) }}</div>
                </div>
            </div>
            <div class="no-date" v-else>{{ $t('tableNoData') }}</div>
            <div class="table-action">
                <div>
                    <b-button variant="flat-primary" class="p-0" @click="editFun(item)">{{ $t('edit') }}</b-button>
                    <b-button variant="flat-primary" class="p-0 ml-24" @click="delFun(item)">{{ $t('delete') }}</b-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script>
export default {
    props: {
        timeTable: {
            type: Array,
            default: () => []
        },
        //按周还是按天
        availableType: {
            type: Number,
            default: 1
        },
        salesTimeType: {
            type: Number,
            default: 1
        }
    },
    data() {
        return {
            visible: false
        };
    },
    watch: {},
    methods: {
        editFun() {
            this.$emit('saleTimeChange');
        },
        delFun() {
            this.$emit('delete');
        },
        formatTime(stamp1, stamp2) {
            let one = Date.intlDateTimeFormat({ timestamp: stamp1, format: 'hh:mm a' });
            let two = Date.intlDateTimeFormat({ timestamp: stamp2, format: 'hh:mm a' });
            return `${one} - ${two}`;
        }
    }
};
</script>

<style lang="scss" scoped>
.sale-time {
    .column-date {
        width: 150px;
    }
    .column-time {
        width: 250px;
    }
    .column-action {
        width: 250px;
    }
    .header {
        display: flex;
        align-items: center;
        height: 53px;
        background-color: #f3f2f7;
        padding: 0 20px;
        color: #6c6c6c;
        font-weight: 600;
    }
    &-content {
        padding: 0 20px;
        display: flex;
        min-height: 53px;
        .no-date {
            width: 400px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6c6c6c;
            font-weight: 600;
        }
        .table-time {
            width: 400px;

            .table-time-tr {
                display: flex;
                align-items: center;
                height: 53px;
                border-bottom: 1px solid #d8d6de;
            }
        }
        .table-action {
            display: flex;
            align-items: center;
            width: 250px;
        }
    }
}
</style>
