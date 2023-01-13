<template>
  <div class="default-card p-40">
    <div class="font-small-4 font-weight-bolder color333">基础设置</div>
    <div class="d-flex align-items-center mb-20 mt-20">
      <div class="color333">当前面等待的剩余桌数为</div>
      <b-input-group
        style="width: 113px"
        append="分钟"
        class="input-group-merge ml-16 mr-16"
      >
        <b-form-input type="number" v-model="waitTableFrom.table"  placeholder="时长"/>
      </b-input-group>
      <div class="mr-20 color333">，开始发送餐桌准备就绪提醒短信</div>
      <b-form-checkbox
        v-model="waitTableFrom.switchChecked"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <!--自动过号（没有回复）-->
    <div class="d-flex align-items-center mb-20 mt-20">
      <div class="color333">自动过号（没有回复）</div>
      <div class="tip"></div>
      <b-input-group
        style="width: 113px"
        append="分钟"
        class="input-group-merge ml-16 mr-16"
      >
        <b-form-input type="number" v-model="replyFrom.time"  placeholder="时长"/>
      </b-input-group>
      <b-form-checkbox
        v-model="replyFrom.switchChecked"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <!--自动过号（回复后）-->
    <div class="d-flex align-items-center mb-20 mt-20">
      <div class="color333">自动过号（回复后）</div>
      <div class="tip"></div>
      <b-input-group
        style="width: 113px"
        append="分钟"
        class="input-group-merge ml-16 mr-16"
      >
        <b-form-input type="number" v-model="noReplyFrom.time"  placeholder="时长"/>
      </b-input-group>
      <b-form-checkbox
        v-model="noReplyFrom.switchChecked"
        name="check-button"
        switch
        inline
      >
      </b-form-checkbox>
    </div>
    <b-button class="w-95 mt-2" variant="primary" @click="saveBtn">保存</b-button>
  </div>
</template>

<script>

  export default {
    data() {
      return {
        waitTableFrom: {
          switchChecked: false,
          table: 0
        },
        replyFrom: {
          switchChecked: false,
          time: 1
        },
        noReplyFrom: {
          switchChecked: false,
          time: 1
        },
      }
    },
    methods: {
      saveBtn() {

      },
    }
  }

</script>

<style lang="scss" scoped>

</style>
