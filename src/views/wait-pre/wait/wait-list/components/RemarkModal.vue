<template>
  <Modal
    v-model="visible"
    noCloseOnBackdrop
    title="编辑备注"
    size="md"
    @confirm="confirmBtn"
    @cancel="visible = false"
  >
    <b-row class="mb-20">
      <b-col>
        <b-form-group label="商家备注">
          <b-form-textarea
            id="textarea-default"
            v-model="remark"
            placeholder="Textarea"
            rows="6"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>
  import {update_wait_remark} from '@/api/modules/wait'
  export default {
    props: {
      curItem: {
        type: Object,
        default: () => {}
      }
    },
    data() {
      return {
        visible: false,
        remark: ''
      }
    },
    watch: {
      curItem(newVal) {
        this.remark = newVal.remark || ''
      }
    },
    methods: {
      confirmBtn() {
        const {remark, curItem} = this
        update_wait_remark({
          remark,
          waitId: curItem.waitId
        }).then(() => {
          this.visible = false
          this.$message.success()
          //更新等位列表
          this.$bus.$emit('updateWaitList')
        })
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
